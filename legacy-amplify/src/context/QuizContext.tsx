import { createContext, useContext, useState, useCallback, useRef, type ReactNode } from 'react';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

function getClient() {
  return generateClient<Schema>();
}

const TOTAL_QUESTIONS = 50;

interface WordData { id: string; word: string; meaning: string; level: number; }
interface Question { word: string; meaning: string; choices: string[]; questionType: 'EN_TO_JP' | 'JP_TO_EN'; wordId: string; correctAnswer: string; }
interface Progress { current: number; total: number; correctCount: number; }
interface Feedback { isCorrect: boolean; correctAnswer: string; }
interface QuizResult { sessionId: string; estimatedVocabulary: number; accuracy: number; confidenceScore: number; levelBreakdown: { level: number; correct: number; total: number; accuracy: number }[]; weakCategories: string[]; advice: { summary: string; weakPoints: string[]; recommendations: { title: string; description: string }[] }; }
interface QuizContextType { sessionId: string | null; currentQuestion: Question | null; progress: Progress; feedback: Feedback | null; isLoading: boolean; isComplete: boolean; result: QuizResult | null; startQuiz: (selfAssessedLevel: number) => Promise<void>; submitAnswer: (selectedChoice: string) => Promise<void>; }

const QuizContext = createContext<QuizContextType | null>(null);

function getStep(i: number) { return i < 15 ? 1.0 : i < 35 ? 0.5 : 0.25; }
function clamp(v: number, min: number, max: number) { return Math.max(min, Math.min(max, v)); }
function selectTargetLevel(est: number) { const base = Math.round(est); const v = [-1,0,0,0,1][Math.floor(Math.random()*5)]; return clamp(base+v,1,12); }

function buildChoices(correct: WordData, pool: WordData[], qType: 'EN_TO_JP'|'JP_TO_EN'): string[] {
  const ans = qType === 'EN_TO_JP' ? correct.meaning : correct.word;
  const dist = pool.filter(w => w.id !== correct.id).sort(() => Math.random()-0.5).slice(0,4).map(w => qType === 'EN_TO_JP' ? w.meaning : w.word);
  return [ans, ...dist].sort(() => Math.random()-0.5);
}

function generateAdvice(vocab: number) {
  const m: Record<number,{eiken:string;toeic:string}> = {1:{eiken:'4級',toeic:'-'},2:{eiken:'3級',toeic:'-'},3:{eiken:'準2級',toeic:'400'},4:{eiken:'準2〜2級',toeic:'500'},5:{eiken:'2級',toeic:'550'},6:{eiken:'2級',toeic:'650'},7:{eiken:'準1級',toeic:'700'},8:{eiken:'準1級',toeic:'800'},9:{eiken:'準1〜1級',toeic:'850'},10:{eiken:'1級',toeic:'900'},11:{eiken:'1級',toeic:'950'},12:{eiken:'1級超',toeic:'990'}};
  const lvl = clamp(Math.ceil(vocab/1000)||1,1,12); const info = m[lvl];
  const summary = `あなたの推定語彙数は約${vocab.toLocaleString()}語です（英検${info.eiken}相当${info.toeic!=='-'?`、TOEIC ${info.toeic}点目安`:''}）。`;
  const weakPoints = ['全体的にバランス良好'];
  const recommendations = lvl<=4?[{title:'基礎語彙の強化',description:'中学〜高校基礎の単語帳で土台を固めましょう'},{title:'多読',description:'Graded Readersレベル1-2から'}]:lvl<=8?[{title:'英検準1級単語帳',description:'パス単準1級で体系的に'},{title:'英語ニュース',description:'BBC Learning Englishで実践'}]:[{title:'英検1級単語帳',description:'パス単1級で上級語彙を網羅'},{title:'語源学習',description:'ラテン語・ギリシャ語の語根を学習'}];
  return { summary, weakPoints, recommendations };
}

export function QuizProvider({ children }: { children: ReactNode }) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [progress, setProgress] = useState<Progress>({ current: 0, total: TOTAL_QUESTIONS, correctCount: 0 });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);

  const levelRef = useRef(6);
  const answersRef = useRef<{ level: number; isCorrect: boolean }[]>([]);
  const usedRef = useRef<Set<string>>(new Set());
  const cacheRef = useRef<Map<number, WordData[]>>(new Map());

  const fetchWords = useCallback(async (level: number): Promise<WordData[]> => {
    // Load ALL words on first call, then filter by level from cache
    if (cacheRef.current.size === 0) {
      let allWords: WordData[] = [];
      let nextToken: string | null = null;
      // Paginate through all words
      do {
        const res = await getClient().models.Word.list({ 
          limit: 1000,
          ...(nextToken ? { nextToken } : {}),
        });
        const words = (res.data || []).map(w => ({ id: w.id, word: w.word, meaning: w.meaning, level: w.level }));
        allWords.push(...words);
        nextToken = res.nextToken ?? null;
      } while (nextToken);
      
      // Group by level and cache
      for (const w of allWords) {
        if (!cacheRef.current.has(w.level)) cacheRef.current.set(w.level, []);
        cacheRef.current.get(w.level)!.push(w);
      }
      console.log(`Loaded ${allWords.length} words across ${cacheRef.current.size} levels`);
    }
    return cacheRef.current.get(level) || [];
  }, []);

  const getNextQuestion = useCallback(async (level: number): Promise<Question | null> => {
    // Ensure words are loaded
    if (cacheRef.current.size === 0) {
      await fetchWords(level); // This loads ALL words into cache
    }
    
    const target = selectTargetLevel(level);
    let pool: WordData[] = [];
    
    // Expand search to ALL levels that have data, prioritizing close levels
    const allLevels = Array.from(cacheRef.current.keys()).sort((a, b) => Math.abs(a - target) - Math.abs(b - target));
    
    for (const lvl of allLevels) {
      const words = cacheRef.current.get(lvl) || [];
      pool.push(...words.filter(w => !usedRef.current.has(w.id)));
      if (pool.length >= 10) break;
    }
    
    console.log(`[Quiz] target=${target}, pool unused=${pool.length}, used=${usedRef.current.size}`);

    if (pool.length < 5) {
      // Use ALL remaining unused words across all levels
      pool = [];
      for (const lvl of allLevels) {
        const words = cacheRef.current.get(lvl) || [];
        pool.push(...words.filter(w => !usedRef.current.has(w.id)));
      }
      console.log(`[Quiz] expanded pool=${pool.length}`);
    }

    if (pool.length < 5) return null;
    
    // Fisher-Yates shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    
    const correct = pool[0];
    console.log(`[Quiz] selected: ${correct.word} (level ${correct.level})`);
    
    const qType: 'EN_TO_JP'|'JP_TO_EN' = Math.random()<0.5 ? 'EN_TO_JP' : 'JP_TO_EN';
    const choices = buildChoices(correct, pool, qType);
    const correctAnswer = qType === 'EN_TO_JP' ? correct.meaning : correct.word;
    usedRef.current.add(correct.id);
    return { word: correct.word, meaning: correct.meaning, choices, questionType: qType, wordId: correct.id, correctAnswer };
  }, [fetchWords]);

  const startQuiz = useCallback(async (selfAssessedLevel: number) => {
    setIsLoading(true); setIsComplete(false); setResult(null); setFeedback(null);
    levelRef.current = selfAssessedLevel;
    answersRef.current = [];
    usedRef.current = new Set();
    cacheRef.current = new Map();
    try {
      const sr = await getClient().models.QuizSession.create({ status: 'IN_PROGRESS', selfAssessedLevel, currentEstimatedLevel: selfAssessedLevel, totalQuestions: TOTAL_QUESTIONS, currentQuestionIndex: 0, correctCount: 0, startedAt: new Date().toISOString() });
      if (!sr.data) {
        console.error('QuizSession.create failed:', sr.errors);
        return;
      }
      setSessionId(sr.data.id);
      const q = await getNextQuestion(selfAssessedLevel);
      if (q) { setCurrentQuestion(q); setProgress({ current: 1, total: TOTAL_QUESTIONS, correctCount: 0 }); }
    } catch (err) { console.error('startQuiz error:', err); }
    finally { setIsLoading(false); }
  }, [getNextQuestion]);

  const submitAnswer = useCallback(async (selectedChoice: string) => {
    if (!sessionId || !currentQuestion) return;
    setIsLoading(true);
    try {
      const isCorrect = selectedChoice === currentQuestion.correctAnswer;
      setFeedback({ isCorrect, correctAnswer: currentQuestion.correctAnswer });

      const idx = progress.current - 1;
      const step = getStep(idx);
      levelRef.current = clamp(levelRef.current + (isCorrect ? step : -step), 1, 12);
      const newCC = progress.correctCount + (isCorrect ? 1 : 0);
      answersRef.current.push({ level: Math.round(levelRef.current), isCorrect });

      getClient().models.QuizAnswer.create({ sessionId, questionIndex: idx, wordId: currentQuestion.wordId, questionType: currentQuestion.questionType, selectedAnswer: selectedChoice, correctAnswer: currentQuestion.correctAnswer, isCorrect, wordLevel: Math.round(levelRef.current), answeredAt: new Date().toISOString() });

      const newIdx = idx + 1;
      const done = newIdx >= TOTAL_QUESTIONS;

      setTimeout(async () => {
        setFeedback(null);
        if (done) {
          setIsComplete(true);
          const lm = new Map<number,{c:number;t:number}>();
          for (const a of answersRef.current) { const cur = lm.get(a.level)||{c:0,t:0}; cur.t++; if(a.isCorrect) cur.c++; lm.set(a.level,cur); }
          const bd = Array.from(lm.entries()).map(([l,d])=>({level:l,correct:d.c,total:d.t,accuracy:d.c/d.t})).sort((a,b)=>a.level-b.level);
          let hp=0; for(const b of bd){if(b.total>=2&&b.accuracy>=0.6) hp=b.level;}
          const vocab=hp*1000; const acc=newCC/TOTAL_QUESTIONS;
          const advice=generateAdvice(vocab);
          setResult({sessionId,estimatedVocabulary:vocab,accuracy:acc,confidenceScore:0.7,levelBreakdown:bd,weakCategories:[],advice});
          await getClient().models.UserResult.create({sessionId,estimatedVocabulary:vocab,accuracy:acc,confidenceScore:0.7,levelBreakdown:JSON.stringify(bd),weakCategories:[],advice:JSON.stringify(advice),completedAt:new Date().toISOString()});
          await getClient().models.QuizSession.update({id:sessionId,status:'COMPLETED',completedAt:new Date().toISOString(),correctCount:newCC,currentQuestionIndex:newIdx,currentEstimatedLevel:levelRef.current});
        } else {
          const nq = await getNextQuestion(levelRef.current);
          if (nq) { setCurrentQuestion(nq); setProgress({current:newIdx+1,total:TOTAL_QUESTIONS,correctCount:newCC}); }
        }
      }, 1200);
    } catch (err) { console.error('submitAnswer error:', err); }
    finally { setIsLoading(false); }
  }, [sessionId, currentQuestion, progress, getNextQuestion]);

  return (
    <QuizContext.Provider value={{ sessionId, currentQuestion, progress, feedback, isLoading, isComplete, result, startQuiz, submitAnswer }}>
      {children}
    </QuizContext.Provider>
  );
}

export function useQuizContext() {
  const ctx = useContext(QuizContext);
  if (!ctx) throw new Error('useQuizContext must be used within QuizProvider');
  return ctx;
}
