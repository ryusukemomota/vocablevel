# Application Design - VocabLevel（統合ドキュメント）

## Technology Stack
- **Frontend**: React + Vite + TypeScript + Amplify UI Components + Tailwind CSS
- **Backend**: AWS Amplify Gen2（AppSync + DynamoDB + Cognito + Lambda）
- **Hosting**: Amplify Hosting（CDN + 自動デプロイ）

---

## Architecture Overview

```
+--------------------------------------------------+
|              Frontend (React + Vite)              |
|                                                  |
|  +----------+  +--------+  +---------+  +-----+ |
|  |Quiz      |  |Results |  |History  |  |Auth | |
|  |Module    |  |Module  |  |Module   |  |     | |
|  +----------+  +--------+  +---------+  +-----+ |
|  +------------------------------------------+   |
|  |         Gamification Module               |   |
|  +------------------------------------------+   |
|  +------------------------------------------+   |
|  |    Custom Hooks (useQuiz, useResults...)  |   |
|  +------------------------------------------+   |
|  +------------------------------------------+   |
|  |    Amplify Client (generateClient)        |   |
|  +------------------------------------------+   |
+--------------------------------------------------+
                        |
                        | GraphQL (HTTPS)
                        v
+--------------------------------------------------+
|           AWS AppSync (GraphQL API)              |
|                                                  |
|  +-------------------+  +---------------------+ |
|  | DynamoDB Resolvers |  | Lambda Resolvers    | |
|  | (CRUD operations)  |  | (Business Logic)    | |
|  +-------------------+  +---------------------+ |
+--------------------------------------------------+
         |                          |
         v                          v
+----------------+     +------------------------+
| DynamoDB       |     | Lambda Functions       |
| Tables:        |     |                        |
| - Word         |     | - adaptiveEngine       |
| - QuizSession  |     | - estimateVocabulary   |
| - QuizAnswer   |     | - generateAdvice       |
| - UserResult   |     | - checkBadges          |
| - Badge        |     +------------------------+
| - UserBadge    |
+----------------+
         ^
         |
+----------------+
| Cognito        |
| (Auth)         |
| - Email+PW     |
| - Google OAuth  |
| - Guest Access  |
+----------------+
```

---

## Key Design Decisions

### 1. 適応型テストはLambdaで実行
- フロントエンドにアルゴリズムを置くとチート可能
- Lambdaで次の問題を決定し、正解情報をサーバーサイドで管理

### 2. ゲストユーザーの結果移行
- 匿名でテストを受け、後からログインして結果を紐付け可能
- セッションIDベースで結果を一時保持

### 3. 語彙データはDynamoDBに静的保持
- 初回デプロイ時にSVL/NGSLデータをBatchWrite
- レベル（1〜12）をパーティションキーに利用して効率的クエリ

### 4. バッジ判定はテスト完了時に一括実行
- リアルタイム判定ではなく、completeQuizSession時にcheckBadges Lambdaを呼び出し
- 条件はBadgeテーブルにJSON形式で定義

### 5. スタイリング: Tailwind CSS + Amplify UI
- 認証フォーム: Amplify UI `<Authenticator>` コンポーネント
- クイズUI: Tailwind CSSでカスタムデザイン
- チャート: Chart.js or Recharts

---

## Amplify Gen2 Resource Structure

```
amplify/
  ├── auth/
  │   └── resource.ts          # Cognito設定
  ├── data/
  │   └── resource.ts          # DynamoDBスキーマ + AppSync
  ├── functions/
  │   ├── adaptive-engine/
  │   │   └── handler.ts
  │   ├── estimate-vocabulary/
  │   │   └── handler.ts
  │   ├── generate-advice/
  │   │   └── handler.ts
  │   └── check-badges/
  │       └── handler.ts
  └── backend.ts               # バックエンド統合定義
```

---

## Data Models Summary

| Model | Key Fields | Purpose |
|---|---|---|
| Word | id, word, meaning, level, category | 語彙データ |
| QuizSession | id, userId?, startedAt, status, estimatedLevel | テストセッション |
| QuizAnswer | id, sessionId, wordId, selectedAnswer, isCorrect, level | 回答記録 |
| UserResult | id, userId, sessionId, estimatedVocabulary, accuracy, completedAt | 結果サマリー |
| Badge | id, name, description, condition, icon | バッジ定義 |
| UserBadge | id, userId, badgeId, earnedAt | 獲得バッジ |

---

## See Also
- `components.md` — コンポーネント詳細
- `component-methods.md` — メソッドシグネチャ
- `services.md` — サービス設計
- `component-dependency.md` — 依存関係とデータフロー
