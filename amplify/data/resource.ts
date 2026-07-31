import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

const schema = a.schema({
  QuestionType: a.enum(['EN_TO_JP', 'JP_TO_EN']),
  SessionStatus: a.enum(['IN_PROGRESS', 'COMPLETED', 'ABANDONED']),

  Word: a
    .model({
      word: a.string().required(),
      meaning: a.string().required(),
      level: a.integer().required(),
      category: a.string().required(),
      partOfSpeech: a.string().required(),
    })
    .authorization((allow) => [allow.guest().to(['read']), allow.authenticated().to(['read'])]),

  QuizSession: a
    .model({
      userId: a.string(),
      status: a.ref('SessionStatus').required(),
      selfAssessedLevel: a.integer().required(),
      currentEstimatedLevel: a.float(),
      totalQuestions: a.integer().default(50),
      currentQuestionIndex: a.integer().default(0),
      correctCount: a.integer().default(0),
      currentWordId: a.string(),
      currentCorrectAnswer: a.string(),
      startedAt: a.datetime(),
      completedAt: a.datetime(),
    })
    .authorization((allow) => [allow.guest().to(['create', 'read', 'update']), allow.owner()]),

  QuizAnswer: a
    .model({
      sessionId: a.id().required(),
      questionIndex: a.integer().required(),
      wordId: a.id().required(),
      questionType: a.ref('QuestionType').required(),
      selectedAnswer: a.string().required(),
      correctAnswer: a.string().required(),
      isCorrect: a.boolean().required(),
      wordLevel: a.integer().required(),
      answeredAt: a.datetime(),
    })
    .authorization((allow) => [allow.guest().to(['create', 'read']), allow.owner()]),

  UserResult: a
    .model({
      sessionId: a.id().required(),
      userId: a.string(),
      estimatedVocabulary: a.integer().required(),
      accuracy: a.float().required(),
      confidenceScore: a.float().required(),
      levelBreakdown: a.json(),
      weakCategories: a.string().array(),
      advice: a.json(),
      completedAt: a.datetime(),
    })
    .authorization((allow) => [allow.guest().to(['create', 'read']), allow.owner()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'identityPool',
  },
});
