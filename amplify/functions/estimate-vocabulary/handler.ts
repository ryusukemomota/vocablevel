import type { Schema } from '../../data/resource';

interface LevelResult {
  level: number;
  correct: number;
  total: number;
  accuracy: number;
}

interface AdviceItem {
  title: string;
  description: string;
  url?: string;
}

const PASS_THRESHOLD = 0.6;
const WORDS_PER_LEVEL = 1000;
const MIN_QUESTIONS_FOR_LEVEL = 2;

const LEVEL_EXAM_MAP: Record<number, { eiken: string; toeic: string }> = {
  1: { eiken: '4級', toeic: '-' },
  2: { eiken: '3級', toeic: '-' },
  3: { eiken: '準2級', toeic: '400' },
  4: { eiken: '準2〜2級', toeic: '500' },
  5: { eiken: '2級', toeic: '550' },
  6: { eiken: '2級', toeic: '650' },
  7: { eiken: '準1級', toeic: '700' },
  8: { eiken: '準1級', toeic: '800' },
  9: { eiken: '準1〜1級', toeic: '850' },
  10: { eiken: '1級', toeic: '900' },
  11: { eiken: '1級', toeic: '950' },
  12: { eiken: '1級超', toeic: '990' },
};

function calculateLevelBreakdown(answers: { level: number; isCorrect: boolean }[]): LevelResult[] {
  const levelMap = new Map<number, { correct: number; total: number }>();

  for (const answer of answers) {
    const current = levelMap.get(answer.level) || { correct: 0, total: 0 };
    current.total++;
    if (answer.isCorrect) current.correct++;
    levelMap.set(answer.level, current);
  }

  return Array.from(levelMap.entries())
    .map(([level, data]) => ({
      level,
      correct: data.correct,
      total: data.total,
      accuracy: data.total > 0 ? data.correct / data.total : 0,
    }))
    .sort((a, b) => a.level - b.level);
}

function estimateVocabularyCount(levelBreakdown: LevelResult[]): number {
  let highestPassedLevel = 0;
  let boundaryAccuracy = 0;

  for (const result of levelBreakdown) {
    if (result.total < MIN_QUESTIONS_FOR_LEVEL) continue;
    if (result.accuracy >= PASS_THRESHOLD) {
      highestPassedLevel = result.level;
      boundaryAccuracy = result.accuracy;
    }
  }

  const baseVocabulary = highestPassedLevel * WORDS_PER_LEVEL;
  const boundaryAdjustment =
    boundaryAccuracy > PASS_THRESHOLD
      ? ((boundaryAccuracy - PASS_THRESHOLD) / (1 - PASS_THRESHOLD)) * WORDS_PER_LEVEL
      : 0;

  return Math.round(baseVocabulary + boundaryAdjustment);
}

function calculateConfidence(answers: { level: number; isCorrect: boolean }[], levelBreakdown: LevelResult[]): number {
  // Diversity: how many unique levels were tested
  const uniqueLevels = new Set(answers.map((a) => a.level)).size;
  const diversity = uniqueLevels / 12;

  // Convergence: stability of later answers
  const lateAnswers = answers.slice(35);
  if (lateAnswers.length === 0) return 0.5;

  const lateLevels = lateAnswers.map((a) => a.level);
  const mean = lateLevels.reduce((sum, l) => sum + l, 0) / lateLevels.length;
  const variance = lateLevels.reduce((sum, l) => sum + (l - mean) ** 2, 0) / lateLevels.length;
  const stdDev = Math.sqrt(variance);
  const convergence = 1 - stdDev / 6;

  return Math.min(Math.max(convergence * diversity * 2, 0), 1);
}

function generateAdvice(estimatedVocabulary: number, weakCategories: string[], levelBreakdown: LevelResult[]): { summary: string; weakPoints: string[]; recommendations: AdviceItem[] } {
  const levelEstimate = Math.ceil(estimatedVocabulary / WORDS_PER_LEVEL);
  const examInfo = LEVEL_EXAM_MAP[Math.min(levelEstimate, 12)] || LEVEL_EXAM_MAP[12];

  const summary = `あなたの推定語彙数は約${estimatedVocabulary.toLocaleString()}語です（英検${examInfo.eiken}相当${examInfo.toeic !== '-' ? `、TOEIC ${examInfo.toeic}点目安` : ''}）。`;

  const weakPoints = weakCategories.length > 0
    ? weakCategories.map((cat) => `「${cat}」分野の語彙が弱い傾向があります`)
    : ['全体的にバランスよく語彙力があります'];

  const recommendations: AdviceItem[] = [];

  if (levelEstimate <= 4) {
    recommendations.push(
      { title: '基礎語彙の強化', description: '中学〜高校基礎レベルの単語帳で土台を固めましょう' },
      { title: '多読', description: 'Graded Readersのレベル1-2から始めてみましょう' },
      { title: '単語アプリ', description: '毎日10語ずつ新しい単語を覚える習慣をつけましょう' },
    );
  } else if (levelEstimate <= 8) {
    recommendations.push(
      { title: '英検準1級単語帳', description: 'パス単準1級などで語彙を体系的に増やしましょう' },
      { title: '英語ニュース', description: 'BBC Learning EnglishやVOA Learning Englishで実践的に語彙を増やしましょう' },
      { title: 'コロケーション学習', description: '単語単体でなく、よく使われる組み合わせで覚えましょう' },
    );
  } else {
    recommendations.push(
      { title: '英検1級単語帳', description: 'パス単1級やWordly Wiseで上級語彙を網羅しましょう' },
      { title: '英語の原書', description: 'ノンフィクションや専門書で文脈から語彙を吸収しましょう' },
      { title: '語源学習', description: 'ラテン語・ギリシャ語の語根を学んで未知の語彙を推測する力をつけましょう' },
    );
  }

  return { summary, weakPoints, recommendations };
}

export const handler: Schema['completeQuizSession']['functionHandler'] = async (event) => {
  const { sessionId } = event.arguments;

  // In production: Read all QuizAnswer records for this session from DynamoDB
  // For now, demonstrate the calculation logic structure
  const answers: { level: number; isCorrect: boolean; category: string }[] = [];

  const levelBreakdown = calculateLevelBreakdown(answers);
  const estimatedVocab = estimateVocabularyCount(levelBreakdown);
  const accuracy = answers.length > 0 ? answers.filter((a) => a.isCorrect).length / answers.length : 0;
  const confidenceScore = calculateConfidence(answers, levelBreakdown);

  // Identify weak categories
  const incorrectAnswers = answers.filter((a) => !a.isCorrect);
  const categoryCounts = new Map<string, number>();
  for (const answer of incorrectAnswers) {
    categoryCounts.set(answer.category, (categoryCounts.get(answer.category) || 0) + 1);
  }
  const weakCategories = Array.from(categoryCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([cat]) => cat);

  const advice = generateAdvice(estimatedVocab, weakCategories, levelBreakdown);

  // In production: Write UserResult to DynamoDB, update QuizSession status

  return {
    sessionId,
    estimatedVocabulary: estimatedVocab,
    accuracy,
    confidenceScore,
    levelBreakdown: JSON.stringify(levelBreakdown),
    weakCategories,
    advice: JSON.stringify(advice),
  };
};
