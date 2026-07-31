import { DynamoDBClient, ScanCommand } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';
import { randomUUID } from 'crypto';

const ddbClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(ddbClient);

const WORD_TABLE = process.env.WORD_TABLE_NAME || '';
const SESSION_TABLE = process.env.SESSION_TABLE_NAME || '';
const ANSWER_TABLE = process.env.ANSWER_TABLE_NAME || '';
const TOTAL_QUESTIONS = 50;

function getStep(questionIndex: number): number {
  if (questionIndex < 15) return 1.0;
  if (questionIndex < 35) return 0.5;
  return 0.25;
}

function clampLevel(level: number): number {
  return Math.max(1.0, Math.min(12.0, level));
}

function selectQuestionType(): 'EN_TO_JP' | 'JP_TO_EN' {
  return Math.random() < 0.5 ? 'EN_TO_JP' : 'JP_TO_EN';
}

function selectTargetLevel(estimatedLevel: number): number {
  const base = Math.round(estimatedLevel);
  const variation = [-1, 0, 0, 0, 1][Math.floor(Math.random() * 5)];
  return Math.max(1, Math.min(12, base + variation));
}

async function getWordsByLevel(level: number): Promise<{ id: string; word: string; meaning: string }[]> {
  const result = await ddbClient.send(new ScanCommand({
    TableName: WORD_TABLE,
    FilterExpression: '#lvl = :level',
    ExpressionAttributeNames: { '#lvl': 'level' },
    ExpressionAttributeValues: { ':level': { N: String(level) } },
  }));

  return (result.Items || []).map((item) => {
    const obj = unmarshall(item);
    return { id: obj.id, word: obj.word, meaning: obj.meaning };
  });
}

function buildChoices(
  correctWord: { word: string; meaning: string },
  pool: { word: string; meaning: string }[],
  questionType: 'EN_TO_JP' | 'JP_TO_EN',
): string[] {
  const correctAnswer = questionType === 'EN_TO_JP' ? correctWord.meaning : correctWord.word;
  const distractors = pool
    .filter((w) => w.word !== correctWord.word)
    .sort(() => Math.random() - 0.5)
    .slice(0, 4)
    .map((w) => (questionType === 'EN_TO_JP' ? w.meaning : w.word));

  return [correctAnswer, ...distractors].sort(() => Math.random() - 0.5);
}

export const handler = async (event: any) => {
  const fieldName = event.info?.fieldName || event.fieldName;
  const args = event.arguments;

  if (fieldName === 'startQuizSession') {
    const { selfAssessedLevel } = args;
    const targetLevel = selectTargetLevel(selfAssessedLevel);
    const questionType = selectQuestionType();

    let words = await getWordsByLevel(targetLevel);
    if (words.length < 5) {
      const f1 = await getWordsByLevel(Math.max(1, targetLevel - 1));
      const f2 = await getWordsByLevel(Math.min(12, targetLevel + 1));
      words = [...words, ...f1, ...f2];
    }

    if (words.length < 5) {
      return {
        sessionId: 'error',
        questionWord: 'データ不足',
        questionMeaning: 'npm run seed を実行してください',
        choices: ['選択肢1', '選択肢2', '選択肢3', '選択肢4', '選択肢5'],
        questionType: 'EN_TO_JP',
        wordId: 'none',
      };
    }

    const shuffled = words.sort(() => Math.random() - 0.5);
    const correctWord = shuffled[0];
    const choices = buildChoices(correctWord, shuffled, questionType);
    const sessionId = randomUUID();

    await docClient.send(new PutCommand({
      TableName: SESSION_TABLE,
      Item: {
        id: sessionId,
        status: 'IN_PROGRESS',
        selfAssessedLevel,
        currentEstimatedLevel: selfAssessedLevel,
        totalQuestions: TOTAL_QUESTIONS,
        currentQuestionIndex: 0,
        correctCount: 0,
        currentWordId: correctWord.id,
        currentCorrectAnswer: questionType === 'EN_TO_JP' ? correctWord.meaning : correctWord.word,
        startedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    }));

    return {
      sessionId,
      questionWord: correctWord.word,
      questionMeaning: correctWord.meaning,
      choices,
      questionType,
      wordId: correctWord.id,
    };
  }

  if (fieldName === 'submitQuizAnswer') {
    const { sessionId, selectedAnswer } = args;

    const sessionResult = await docClient.send(new GetCommand({
      TableName: SESSION_TABLE,
      Key: { id: sessionId },
    }));

    if (!sessionResult.Item) throw new Error('Session not found');
    const session = sessionResult.Item;

    const currentIndex = session.currentQuestionIndex || 0;
    const currentLevel = session.currentEstimatedLevel || 6;
    const correctCount = session.correctCount || 0;
    const currentCorrectAnswer = session.currentCorrectAnswer || '';
    const currentWordId = session.currentWordId || '';

    const isCorrect = selectedAnswer === currentCorrectAnswer;
    const step = getStep(currentIndex);
    const newLevel = clampLevel(currentLevel + (isCorrect ? step : -step));
    const newCorrectCount = correctCount + (isCorrect ? 1 : 0);
    const newIndex = currentIndex + 1;
    const isComplete = newIndex >= TOTAL_QUESTIONS;

    await docClient.send(new PutCommand({
      TableName: ANSWER_TABLE,
      Item: {
        id: randomUUID(),
        sessionId,
        questionIndex: currentIndex,
        wordId: currentWordId,
        questionType: 'EN_TO_JP',
        selectedAnswer,
        correctAnswer: currentCorrectAnswer,
        isCorrect,
        wordLevel: Math.round(currentLevel),
        answeredAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    }));

    let nextQuestionWord: string | null = null;
    let nextQuestionMeaning: string | null = null;
    let nextChoices: string[] | null = null;
    let nextQuestionType: string | null = null;
    let nextWordId: string | null = null;
    let nextCorrectAnswer = '';

    if (!isComplete) {
      const nextLevel = selectTargetLevel(newLevel);
      let nextWords = await getWordsByLevel(nextLevel);
      if (nextWords.length < 5) {
        const nf1 = await getWordsByLevel(Math.max(1, nextLevel - 1));
        const nf2 = await getWordsByLevel(Math.min(12, nextLevel + 1));
        nextWords = [...nextWords, ...nf1, ...nf2];
      }

      if (nextWords.length >= 5) {
        const shuffled = nextWords.sort(() => Math.random() - 0.5);
        const nextCorrect = shuffled[0];
        const qType = selectQuestionType();
        nextQuestionWord = nextCorrect.word;
        nextQuestionMeaning = nextCorrect.meaning;
        nextChoices = buildChoices(nextCorrect, shuffled, qType);
        nextQuestionType = qType;
        nextWordId = nextCorrect.id;
        nextCorrectAnswer = qType === 'EN_TO_JP' ? nextCorrect.meaning : nextCorrect.word;
      }
    }

    const updateExpression = isComplete
      ? 'SET currentQuestionIndex = :idx, currentEstimatedLevel = :lvl, correctCount = :cc, currentWordId = :wid, currentCorrectAnswer = :ca, updatedAt = :ua, #st = :st, completedAt = :ct'
      : 'SET currentQuestionIndex = :idx, currentEstimatedLevel = :lvl, correctCount = :cc, currentWordId = :wid, currentCorrectAnswer = :ca, updatedAt = :ua';

    const expressionValues: any = {
      ':idx': newIndex,
      ':lvl': newLevel,
      ':cc': newCorrectCount,
      ':wid': nextWordId || '',
      ':ca': nextCorrectAnswer,
      ':ua': new Date().toISOString(),
    };

    if (isComplete) {
      expressionValues[':st'] = 'COMPLETED';
      expressionValues[':ct'] = new Date().toISOString();
    }

    await docClient.send(new UpdateCommand({
      TableName: SESSION_TABLE,
      Key: { id: sessionId },
      UpdateExpression: updateExpression,
      ...(isComplete ? { ExpressionAttributeNames: { '#st': 'status' } } : {}),
      ExpressionAttributeValues: expressionValues,
    }));

    return {
      isCorrect,
      correctAnswer: currentCorrectAnswer,
      nextQuestionWord,
      nextQuestionMeaning,
      nextChoices,
      nextQuestionType,
      nextWordId,
      progress: JSON.stringify({
        current: newIndex,
        total: TOTAL_QUESTIONS,
        correctCount: newCorrectCount,
      }),
      isComplete,
    };
  }

  throw new Error(`Unknown field: ${fieldName}`);
};
