# Unit of Work - VocabLevel

## Decomposition Strategy
- **デプロイ単位**: Amplify Gen2プロジェクトとして1つ（フロント+バックエンド一体）
- **開発単位**: 機能別に3ユニットに分割し、段階的に実装
- **各ユニット完了時点で動作確認可能**

---

## Unit 1: Quiz Core（クイズ基盤）

### 責務
- クイズの基本フロー（開始→出題→回答→完了）
- 適応型テストアルゴリズム（難易度調整）
- 語彙数推定ロジック
- 結果表示とアドバイス生成
- 語彙データのスキーマとシード

### 含まれるコンポーネント
- **Frontend**: Quiz Module, Results Module（基本表示）
- **Backend**: Amplify Data（Word, QuizSession, QuizAnswer, UserResult）, adaptiveEngine Lambda, estimateVocabulary Lambda, generateAdvice Lambda
- **Infrastructure**: Amplify プロジェクト初期化、Data スキーマ定義

### 完了基準
- 匿名ユーザーがクイズを開始〜完了できる
- 適応型で50問出題され、推定語彙数が表示される
- アドバイスが表示される
- 認証なしで動作する

---

## Unit 2: Auth & History（認証と履歴）

### 責務
- ユーザー認証（メール+パスワード、Google OAuth）
- ゲストアクセスとログイン後の結果移行
- テスト結果の永続化と履歴一覧
- 語彙力推移グラフ
- ログインユーザー向け詳細結果（レベル別正答率、間違えた単語）

### 含まれるコンポーネント
- **Frontend**: Auth Module, History Module, Results Module（詳細表示）
- **Backend**: Amplify Auth（Cognito設定）, 認可ルール追加, migrateGuestResults mutation

### 前提条件
- Unit 1 が完了していること（クイズ基盤が動作すること）

### 完了基準
- ユーザーがメール or Googleでログインできる
- ログインユーザーの結果がサーバーに保存される
- ゲスト→ログイン時に過去の結果が移行される
- 履歴一覧と推移グラフが表示される

---

## Unit 3: Gamification（ゲーミフィケーション）

### 責務
- バッジシステム（定義、獲得判定、表示）
- 進捗バーとスコア表示（テスト中）
- 連続記録（ストリーク）
- バッジ獲得ポップアップ通知

### 含まれるコンポーネント
- **Frontend**: Gamification Module（BadgeGrid, BadgePopup, StreakCounter）, QuizProgress強化
- **Backend**: checkBadges Lambda, Badge/UserBadge テーブル

### 前提条件
- Unit 1 が完了していること（クイズ完了イベントがトリガー）
- Unit 2 が完了していること（ユーザーIDに紐づくバッジ管理）

### 完了基準
- テスト完了時にバッジ獲得条件がチェックされる
- 獲得バッジがポップアップで通知される
- バッジ一覧ページで獲得済み/未獲得が表示される
- 連続テスト記録が表示される

---

## Code Organization（Greenfield Structure）

```
vocablevel/
├── amplify/
│   ├── auth/
│   │   └── resource.ts
│   ├── data/
│   │   └── resource.ts
│   ├── functions/
│   │   ├── adaptive-engine/
│   │   ├── estimate-vocabulary/
│   │   ├── generate-advice/
│   │   └── check-badges/
│   └── backend.ts
├── src/
│   ├── components/
│   │   ├── quiz/
│   │   ├── results/
│   │   ├── history/
│   │   ├── gamification/
│   │   ├── auth/
│   │   └── common/
│   ├── hooks/
│   │   ├── useQuiz.ts
│   │   ├── useResults.ts
│   │   ├── useBadges.ts
│   │   └── useAuth.ts
│   ├── pages/
│   ├── utils/
│   ├── App.tsx
│   └── main.tsx
├── data/
│   └── vocabulary/          # 語彙データJSON
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```
