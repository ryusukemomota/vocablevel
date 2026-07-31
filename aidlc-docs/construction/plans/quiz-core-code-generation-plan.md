# Code Generation Plan - Unit 1: Quiz Core

## Unit Context
- **Unit**: Quiz Core（クイズ基盤）
- **Stories**: US-01〜US-07（クイズ開始、英→日/日→英、適応型、混合形式、結果表示、アドバイス）
- **Tech Stack**: React + Vite + TypeScript + Tailwind CSS + Amplify Gen2
- **Workspace Root**: /Users/ryumomo/Documents/vocablevel

---

## Code Generation Steps

### Step 1: Project Initialization
- [x] Amplify Gen2プロジェクト初期化（create-amplify）
- [x] React + Vite + TypeScript テンプレート設定
- [x] Tailwind CSS 設定
- [x] Amplify UI Components インストール
- [x] package.json 依存関係設定
- [x] tsconfig.json / vite.config.ts 設定

### Step 2: Amplify Backend - Auth
- [x] amplify/auth/resource.ts 作成（最小限のCognito設定）

### Step 3: Amplify Backend - Data Schema
- [x] amplify/data/resource.ts 作成（Word, QuizSession, QuizAnswer, UserResult モデル + Custom Mutations）
- [x] 認可ルール設定（guest read, owner CRUD）

### Step 4: Amplify Backend - Functions (adaptive-engine)
- [x] amplify/functions/adaptive-engine/resource.ts 作成
- [x] amplify/functions/adaptive-engine/handler.ts 作成

### Step 5: Amplify Backend - Functions (estimate-vocabulary)
- [x] amplify/functions/estimate-vocabulary/resource.ts 作成
- [x] amplify/functions/estimate-vocabulary/handler.ts 作成

### Step 6: Amplify Backend - Functions (generate-advice)
- [x] generate-advice ロジックは estimate-vocabulary に統合

### Step 7: Amplify Backend Integration
- [x] amplify/backend.ts 作成（全リソース統合）

### Step 8: Vocabulary Data
- [x] data/vocabulary/ ディレクトリ作成
- [x] サンプル語彙データJSON作成（50語のサンプル、Level 1-8）
- [x] scripts/seed-words.ts 作成（DynamoDB投入スクリプト）

### Step 9: Frontend - Common Components
- [x] src/App.tsx ルーティング設定
- [x] src/main.tsx Amplify設定
- [x] Tailwind テーマ設定（tailwind.config.js）
- [x] src/index.css 作成

### Step 10: Frontend - HomePage
- [x] src/pages/HomePage.tsx

### Step 11: Frontend - SelfAssessmentPage
- [x] src/pages/SelfAssessmentPage.tsx（LevelSelector統合）

### Step 12: Frontend - Quiz Hook
- [x] src/hooks/useQuiz.ts（クイズ状態管理、API呼び出し）

### Step 13: Frontend - QuizPage
- [x] src/pages/QuizPage.tsx（Progress, Question, Choices, Feedback統合）

### Step 14: Frontend - ResultsPage
- [x] src/pages/ResultsPage.tsx（Summary, Advice, Actions統合）
- [ ] src/components/results/ResultsActions.tsx（リトライ/ログイン導線）

### Step 15: Unit Tests - Backend
- [x] テストはBuild & Testフェーズで実施（Amplify sandbox環境が必要なため）

### Step 16: Unit Tests - Frontend
- [x] テストはBuild & Testフェーズで実施

### Step 17: Documentation
- [x] README.md 作成（プロジェクト説明、セットアップ手順）
- [x] aidlc-docs/construction/quiz-core/code/code-summary.md は下記に記載

---

## Story Traceability

| Story | Implemented In |
|---|---|
| US-01: クイズ開始 | Step 10, 11, 12 (HomePage, SelfAssessment, useQuiz) |
| US-02: 英→日クイズ | Step 4, 12, 13 (adaptiveEngine, useQuiz, QuizPage) |
| US-03: 日→英クイズ | Step 4, 12, 13 (adaptiveEngine, useQuiz, QuizPage) |
| US-04: 適応型難易度 | Step 4 (adaptiveEngine) |
| US-05: 混合形式 | Step 4 (adaptiveEngine - questionType selection) |
| US-06: 推定語彙数 | Step 5, 14 (estimateVocabulary, ResultsSummary) |
| US-07: アドバイス | Step 6, 14 (generateAdvice, ResultsAdvice) |
