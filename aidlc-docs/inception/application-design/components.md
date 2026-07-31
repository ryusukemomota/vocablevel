# Components - VocabLevel

## Frontend Components（React + Vite + TypeScript）

### 1. App Shell
- **責務**: ルーティング、レイアウト、認証状態管理
- **主要サブコンポーネント**: Header, Navigation, Footer

### 2. Quiz Module
- **責務**: クイズのライフサイクル管理（開始→出題→回答→完了）
- **主要サブコンポーネント**:
  - `QuizStart` — テスト開始画面
  - `QuizQuestion` — 問題表示（英→日/日→英の共通コンポーネント）
  - `QuizChoices` — 5択選択肢表示・選択
  - `QuizProgress` — 進捗バー、現在の問題番号
  - `QuizFeedback` — 正解/不正解のフィードバック表示

### 3. Results Module
- **責務**: テスト結果の表示、語彙数推定結果、アドバイス
- **主要サブコンポーネント**:
  - `ResultsSummary` — 推定語彙数、正答率、レベル表示
  - `ResultsAdvice` — 弱点分野と推奨学習リソース
  - `ResultsDetail` — レベル別正答率チャート（ログインユーザー）

### 4. History Module
- **責務**: 過去のテスト結果一覧、推移グラフ
- **主要サブコンポーネント**:
  - `HistoryList` — 結果一覧（日付、語彙数、正答率）
  - `HistoryChart` — 語彙力推移の折れ線グラフ

### 5. Gamification Module
- **責務**: バッジ表示、実績管理、スコア表示
- **主要サブコンポーネント**:
  - `BadgeGrid` — バッジ一覧（獲得済み/未獲得）
  - `BadgePopup` — バッジ獲得通知
  - `StreakCounter` — 連続記録表示

### 6. Auth Module
- **責務**: 認証フロー（Amplify UI Authenticatorを活用）
- **主要サブコンポーネント**:
  - `AuthWrapper` — Amplify `<Authenticator>` ラッパー
  - `ProfilePage` — ユーザープロフィール

---

## Backend Components（Amplify Gen2）

### 7. Amplify Auth（Cognito）
- **責務**: ユーザー認証、セッション管理
- **設定**: メール+パスワード、Googleソーシャルログイン、ゲストアクセス

### 8. Amplify Data（AppSync + DynamoDB）
- **責務**: データモデル定義、GraphQL API自動生成、認可ルール
- **テーブル**:
  - `Word` — 語彙データ（単語、意味、レベル、カテゴリ）
  - `QuizSession` — テストセッション（ユーザー、開始時間、状態）
  - `QuizAnswer` — 各問題の回答記録
  - `UserResult` — テスト結果サマリー（推定語彙数、正答率）
  - `Badge` — バッジ定義
  - `UserBadge` — ユーザーが獲得したバッジ

### 9. Amplify Functions（Lambda）
- **責務**: ビジネスロジック（適応型テストアルゴリズム、語彙数推定）
- **関数**:
  - `adaptiveEngine` — 次の問題選択、難易度調整ロジック
  - `estimateVocabulary` — テスト完了時の語彙数推定計算
  - `generateAdvice` — レベルに応じたアドバイス生成
  - `checkBadges` — バッジ獲得条件チェック

### 10. Amplify Hosting
- **責務**: フロントエンドのデプロイ、CDN配信
- **設定**: 自動デプロイ（Git連携）
