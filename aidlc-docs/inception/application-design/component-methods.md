# Component Methods - VocabLevel

## Frontend Service Layer（TypeScript）

### QuizService
```typescript
// クイズセッションを開始し、最初の問題を取得
startQuiz(): Promise<{ sessionId: string; firstQuestion: Question }>

// 回答を送信し、次の問題を取得（適応型）
submitAnswer(sessionId: string, wordId: string, selectedAnswer: string): Promise<{
  isCorrect: boolean;
  nextQuestion: Question | null;  // null = テスト完了
  progress: { current: number; total: number; correctCount: number };
}>

// テストを完了し結果を取得
completeQuiz(sessionId: string): Promise<QuizResult>
```

### ResultsService
```typescript
// テスト結果の詳細を取得
getResult(sessionId: string): Promise<QuizResult>

// ユーザーの結果履歴を取得
getHistory(limit?: number): Promise<QuizResult[]>

// 語彙力推移データを取得
getProgressData(period: 'month' | '3months' | 'year' | 'all'): Promise<ProgressData[]>
```

### BadgeService
```typescript
// ユーザーのバッジ一覧を取得（獲得済み+未獲得）
getBadges(): Promise<{ earned: Badge[]; locked: Badge[] }>

// 新規獲得バッジを確認
checkNewBadges(sessionId: string): Promise<Badge[]>
```

---

## GraphQL Schema（AppSync）

### Queries
```graphql
# 語彙データ取得（レベル指定）
getWordsByLevel(level: Int!, limit: Int): [Word]

# テスト結果取得
getQuizResult(sessionId: ID!): QuizResult

# 結果履歴取得
listQuizResults(userId: ID!, limit: Int, nextToken: String): QuizResultConnection

# バッジ一覧取得
listUserBadges(userId: ID!): [UserBadge]
```

### Mutations
```graphql
# クイズセッション開始
startQuizSession: QuizSession

# 回答送信（Lambda経由で適応型エンジン呼び出し）
submitQuizAnswer(input: SubmitAnswerInput!): SubmitAnswerResult

# クイズ完了（語彙数推定を実行）
completeQuizSession(sessionId: ID!): QuizResult

# ユーザー結果をゲストから移行
migrateGuestResults(guestSessionIds: [ID!]!): Boolean
```

---

## Lambda Functions

### adaptiveEngine
```typescript
// 入力: 現在のセッション状態（正答履歴、現在の推定レベル）
// 出力: 次に出題すべき単語とその選択肢
handler(event: {
  sessionId: string;
  currentLevel: number;
  answeredWordIds: string[];
  correctCount: number;
  totalAnswered: number;
}): Promise<{
  word: Word;
  choices: string[];  // 5択（正解1 + 誤答4）
  questionType: 'en_to_jp' | 'jp_to_en';
}>
```

### estimateVocabulary
```typescript
// 入力: セッションの全回答データ
// 出力: 推定語彙数とレベル別正答率
handler(event: {
  sessionId: string;
  answers: { wordId: string; level: number; isCorrect: boolean }[];
}): Promise<{
  estimatedVocabulary: number;
  levelBreakdown: { level: number; correct: number; total: number }[];
  confidenceScore: number;
}>
```

### generateAdvice
```typescript
// 入力: 推定結果
// 出力: 学習アドバイス
handler(event: {
  estimatedVocabulary: number;
  levelBreakdown: { level: number; correct: number; total: number }[];
  weakCategories: string[];
}): Promise<{
  summary: string;
  weakPoints: string[];
  recommendations: { title: string; url?: string; description: string }[];
}>
```

### checkBadges
```typescript
// 入力: ユーザーID + テスト結果
// 出力: 新規獲得バッジリスト
handler(event: {
  userId: string;
  sessionResult: QuizResult;
  userStats: { totalTests: number; streak: number; bestScore: number };
}): Promise<Badge[]>
```
