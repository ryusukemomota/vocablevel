# Infrastructure Design - Unit 1: Quiz Core

## Overview
AWS Amplify Gen2でインフラをTypeScriptで宣言的に定義。全リソースはAmplifyが管理するCloudFormationスタックとしてデプロイ。

---

## Amplify Resource Mapping

### amplify/auth/resource.ts
```typescript
// Unit 1では最小限（ゲストアクセスのみ）
// Unit 2で本格的なAuth設定を追加
defineAuth({
  loginWith: {
    email: true,
  },
});
```
**Unit 1 Note**: 認証はUnit 2で本格導入。Unit 1ではAmplify Auth を定義するが、クイズ自体は認証不要（API Key mode）で動作。

---

### amplify/data/resource.ts
```typescript
// Data Schema Definition
const schema = a.schema({
  Word: a.model({
    word: a.string().required(),
    meaning: a.string().required(),
    level: a.integer().required(),
    category: a.string().required(),
    partOfSpeech: a.string().required(),
  }).authorization(allow => [
    allow.guest().to(['read']),
    allow.authenticated().to(['read']),
  ]),

  QuizSession: a.model({
    userId: a.string(),
    status: a.enum(['IN_PROGRESS', 'COMPLETED', 'ABANDONED']),
    selfAssessedLevel: a.integer().required(),
    currentEstimatedLevel: a.float(),
    totalQuestions: a.integer().default(50),
    currentQuestionIndex: a.integer().default(0),
    correctCount: a.integer().default(0),
    startedAt: a.datetime(),
    completedAt: a.datetime(),
  }).authorization(allow => [
    allow.guest().to(['create', 'read', 'update']),
    allow.owner(),
  ]),

  QuizAnswer: a.model({
    sessionId: a.id().required(),
    questionIndex: a.integer().required(),
    wordId: a.id().required(),
    questionType: a.enum(['EN_TO_JP', 'JP_TO_EN']),
    selectedAnswer: a.string().required(),
    correctAnswer: a.string().required(),
    isCorrect: a.boolean().required(),
    wordLevel: a.integer().required(),
    answeredAt: a.datetime(),
  }).authorization(allow => [
    allow.guest().to(['create', 'read']),
    allow.owner(),
  ]),

  UserResult: a.model({
    sessionId: a.id().required(),
    userId: a.string(),
    estimatedVocabulary: a.integer().required(),
    accuracy: a.float().required(),
    confidenceScore: a.float().required(),
    levelBreakdown: a.json(),
    weakCategories: a.string().array(),
    advice: a.json(),
    completedAt: a.datetime(),
  }).authorization(allow => [
    allow.guest().to(['create', 'read']),
    allow.owner(),
  ]),
});
```

---

### amplify/functions/ (Lambda)

| Function | Trigger | Memory | Timeout | Purpose |
|---|---|---|---|---|
| adaptive-engine | AppSync resolver | 256MB | 10s | 次の問題生成 + 難易度調整 |
| estimate-vocabulary | AppSync resolver | 256MB | 10s | 語彙数推定計算 |
| generate-advice | Called by estimate | 256MB | 10s | アドバイス生成 |

**Custom Queries/Mutations（AppSync経由）**:
```typescript
// schema に追加
startQuizSession: a.mutation()
  .arguments({ selfAssessedLevel: a.integer().required() })
  .returns(a.ref('StartQuizResult'))
  .handler(a.handler.function(adaptiveEngine))
  .authorization(allow => [allow.guest(), allow.authenticated()]),

submitQuizAnswer: a.mutation()
  .arguments({
    sessionId: a.id().required(),
    selectedAnswer: a.string().required(),
  })
  .returns(a.ref('SubmitAnswerResult'))
  .handler(a.handler.function(adaptiveEngine))
  .authorization(allow => [allow.guest(), allow.authenticated()]),

completeQuizSession: a.mutation()
  .arguments({ sessionId: a.id().required() })
  .returns(a.ref('QuizResult'))
  .handler(a.handler.function(estimateVocabulary))
  .authorization(allow => [allow.guest(), allow.authenticated()]),
```

---

### amplify/backend.ts
```typescript
import { defineBackend } from '@aws-amplify/backend';
import { auth } from './auth/resource';
import { data } from './data/resource';
import { adaptiveEngine } from './functions/adaptive-engine/resource';
import { estimateVocabulary } from './functions/estimate-vocabulary/resource';
import { generateAdvice } from './functions/generate-advice/resource';

defineBackend({
  auth,
  data,
  adaptiveEngine,
  estimateVocabulary,
  generateAdvice,
});
```

---

## DynamoDB Access Patterns

| Access Pattern | Table | Key Condition | Used By |
|---|---|---|---|
| レベル別単語取得 | Word | PK=level | adaptiveEngine |
| セッション取得 | QuizSession | PK=id | submitQuizAnswer |
| セッション内回答一覧 | QuizAnswer | PK=sessionId | estimateVocabulary |
| ユーザー結果一覧 | UserResult | GSI: userId + completedAt | History (Unit 2) |

---

## Deployment Configuration

| Setting | Value |
|---|---|
| Region | ap-northeast-1 (Tokyo) |
| Branch Strategy | main → production |
| Sandbox | `npx ampx sandbox` (開発時) |
| CI/CD | Amplify Hosting (Git push → auto deploy) |

---

## Data Seeding Strategy

### 語彙データ初期投入
- **方式**: カスタムスクリプト（`scripts/seed-words.ts`）
- **タイミング**: 初回デプロイ後に手動実行 or Amplify custom resource
- **データ形式**: JSON file → DynamoDB BatchWriteItem
- **データ量**: 約12,000語（12レベル × ~1,000語）
- **更新頻度**: ほぼ静的（バージョンアップ時のみ）
