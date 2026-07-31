# Services - VocabLevel

## Service Architecture Overview

Amplify Gen2ではサービスレイヤーが以下のように分割される：

```
Frontend (React)
    │
    ├── React Hooks (状態管理 + API呼び出し)
    │       │
    │       ▼
    ├── Amplify Client (generateClient)
    │       │
    │       ▼
    └── AppSync GraphQL API
            │
            ├── DynamoDB Resolvers (CRUD操作)
            │
            └── Lambda Resolvers (ビジネスロジック)
                    │
                    ├── adaptiveEngine
                    ├── estimateVocabulary
                    ├── generateAdvice
                    └── checkBadges
```

---

## Frontend Services（React Custom Hooks）

### useQuiz
- **責務**: クイズのライフサイクル管理
- **状態**: currentQuestion, progress, isLoading, sessionId
- **操作**: startQuiz, submitAnswer, completeQuiz

### useResults
- **責務**: テスト結果の取得と表示
- **状態**: result, history, progressData
- **操作**: fetchResult, fetchHistory, fetchProgressData

### useBadges
- **責務**: バッジの取得と新規獲得チェック
- **状態**: badges, newBadges
- **操作**: fetchBadges, checkNewBadges, dismissNewBadge

### useAuth
- **責務**: 認証状態管理（Amplify Auth連携）
- **状態**: user, isAuthenticated, isGuest
- **操作**: signIn, signOut, signUp, migrateGuestData

---

## Backend Services（Lambda Functions）

### Adaptive Test Engine Service
- **責務**: 適応型テストの核心ロジック
- **配置**: Lambda function (`adaptiveEngine`)
- **呼び出し元**: AppSync Mutation resolver (`submitQuizAnswer`)
- **ロジック概要**:
  1. 現在の推定レベルに基づいて次の難易度を決定
  2. 該当レベルから未出題の単語をランダム選択
  3. 正解1 + 同レベル付近の誤答4を生成
  4. 英→日/日→英をランダム選択

### Vocabulary Estimation Service
- **責務**: 語彙数の統計的推定
- **配置**: Lambda function (`estimateVocabulary`)
- **呼び出し元**: AppSync Mutation resolver (`completeQuizSession`)
- **ロジック概要**:
  1. レベル別正答率を計算
  2. 各レベルの通過/不通過を判定
  3. 境界レベル × 各レベルの語彙数で推定語彙数を算出
  4. 信頼度スコアを付与

### Advice Generation Service
- **責務**: 学習アドバイスの生成
- **配置**: Lambda function (`generateAdvice`)
- **呼び出し元**: `estimateVocabulary` の後続処理
- **ロジック概要**:
  1. 弱点レベル/カテゴリを特定
  2. レベルに応じた推奨リソースを選択
  3. 具体的なアクションプランを生成

### Badge Check Service
- **責務**: バッジ獲得条件のチェック
- **配置**: Lambda function (`checkBadges`)
- **呼び出し元**: `completeQuizSession` の後続処理
- **ロジック概要**:
  1. テスト結果とユーザー累計統計を取得
  2. 全バッジ条件をチェック
  3. 新規獲得バッジをUserBadgeテーブルに保存
  4. 獲得バッジリストを返却

---

## Data Seeding Service

### 語彙データ初期投入
- **責務**: SVL/NGSLデータをDynamoDBに投入
- **方式**: Amplify custom resource or migration script
- **タイミング**: 初回デプロイ時
- **データ形式**: JSON → DynamoDB BatchWrite
