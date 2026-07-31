# Frontend Components - Unit 1: Quiz Core

## Component Tree

```
App
├── HomePage
│   ├── HeroSection（アプリ説明）
│   └── StartQuizButton
├── SelfAssessmentPage
│   └── LevelSelector（1-12選択）
├── QuizPage
│   ├── QuizProgress（進捗バー + 問題番号）
│   ├── QuizQuestion
│   │   ├── QuestionLabel（「英→日」or「日→英」表示）
│   │   ├── QuestionWord（出題単語/意味）
│   │   └── QuizChoices
│   │       └── ChoiceButton × 5
│   └── QuizFeedback（正解/不正解アニメーション）
└── ResultsPage
    ├── ResultsSummary
    │   ├── VocabularyGauge（語彙数ゲージ）
    │   ├── ScoreDisplay（正答率）
    │   └── LevelBadge（英検/TOEIC相当表示）
    ├── ResultsAdvice
    │   ├── WeakPointsList（弱点分野）
    │   └── RecommendationCards（推奨リソース）
    └── ResultsActions
        ├── RetryButton（もう一度テスト）
        └── SignUpPrompt（結果を保存するならログイン）
```

---

## Component Specifications

### HomePage
- **State**: なし
- **Props**: なし
- **Actions**: 「テスト開始」ボタンクリック → SelfAssessmentPage に遷移

### SelfAssessmentPage
- **State**: selectedLevel (number | null)
- **Props**: なし
- **UI**: 12段階のレベル選択UI（各レベルに簡易説明付き）
- **Actions**: レベル選択 → startQuizSession mutation → QuizPage に遷移
- **Validation**: レベル未選択時はボタン無効

### QuizPage
- **State** (useQuiz hook):
  - session: QuizSession
  - currentQuestion: { word, choices, questionType }
  - progress: { current, total, correctCount }
  - isLoading: boolean
  - feedback: { show, isCorrect } | null
- **Actions**:
  - 選択肢クリック → submitQuizAnswer mutation → feedback表示(1秒) → 次の問題
  - 50問完了 → completeQuizSession mutation → ResultsPage に遷移

### QuizProgress
- **Props**: current (number), total (number), correctCount (number)
- **UI**: プログレスバー + 「15 / 50問」+ 正答数表示

### QuizQuestion
- **Props**: questionType (EN_TO_JP | JP_TO_EN), questionWord (string)
- **UI**: 
  - EN_TO_JP: 英単語を大きく表示、「この単語の意味は？」
  - JP_TO_EN: 日本語意味を表示、「この意味の英単語は？」

### QuizChoices
- **Props**: choices (string[]), onSelect (choice: string) => void, disabled (boolean)
- **UI**: 5つのボタン（縦並び、タップしやすいサイズ）
- **Interaction**: クリック後は全ボタン無効化（二重回答防止）

### QuizFeedback
- **Props**: isCorrect (boolean), correctAnswer (string)
- **UI**: 
  - 正解: 緑色チェックマーク + 「正解！」
  - 不正解: 赤色バツマーク + 正解表示
- **Duration**: 1.2秒表示後に自動で次の問題

### ResultsSummary
- **Props**: estimatedVocabulary (number), accuracy (number), confidenceScore (number)
- **UI**:
  - 大きな数字で語彙数表示（例: 「約 5,250 語」）
  - 円形ゲージでレベル感を視覚化
  - 英検/TOEIC相当をバッジ表示
  - 信頼度が低い場合は注記表示

### ResultsAdvice
- **Props**: weakPoints (string[]), recommendations ({ title, description, url? }[])
- **UI**:
  - 弱点分野をアイコン付きリスト表示
  - 推奨リソースをカード形式で表示（リンク付き）

---

## State Management

### useQuiz Hook
```typescript
interface UseQuizReturn {
  // State
  session: QuizSession | null;
  currentQuestion: Question | null;
  progress: Progress;
  feedback: Feedback | null;
  isLoading: boolean;
  isComplete: boolean;
  result: QuizResult | null;
  
  // Actions
  startQuiz: (selfAssessedLevel: number) => Promise<void>;
  submitAnswer: (selectedChoice: string) => Promise<void>;
}
```

### Page Routing
```
/ → HomePage
/assess → SelfAssessmentPage
/quiz → QuizPage（セッション必須、なければ / にリダイレクト）
/results/:sessionId → ResultsPage
```
