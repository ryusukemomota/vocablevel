# Code Generation Plan - Unit 2: Auth & History

## Unit Context
- **Unit**: Auth & History（認証と履歴）
- **Stories**: US-08〜US-12
- **前提**: Unit 1 (Quiz Core) が完了済み
- **追加機能**: Cognito認証強化、ゲスト結果移行、結果履歴一覧、推移グラフ

---

## Code Generation Steps

### Step 1: Amplify Auth 強化
- [ ] amplify/auth/resource.ts 更新（Google OAuth追加、ゲストアクセス設定）

### Step 2: Data Schema 拡張
- [ ] amplify/data/resource.ts 更新（認可ルール強化、migrateGuestResults mutation追加）

### Step 3: Frontend - Auth Module
- [ ] src/pages/AuthPage.tsx（ログイン/登録）
- [ ] src/components/auth/AuthWrapper.tsx（Amplify Authenticator統合）

### Step 4: Frontend - History Module
- [ ] src/hooks/useResults.ts（結果履歴取得hook）
- [ ] src/pages/HistoryPage.tsx（履歴一覧 + 推移グラフ）
- [ ] src/components/history/HistoryList.tsx
- [ ] src/components/history/HistoryChart.tsx

### Step 5: Frontend - Enhanced Results
- [ ] src/components/results/ResultsDetail.tsx（レベル別正答率チャート、ログインユーザー向け）

### Step 6: Navigation & Layout
- [ ] src/components/common/Header.tsx（ナビゲーション + ログイン状態表示）
- [ ] src/App.tsx 更新（新ルート追加、Header統合）

### Step 7: Guest Migration
- [ ] src/hooks/useAuth.ts（認証状態管理 + ゲスト結果移行ロジック）

### Step 8: Documentation
- [ ] README.md 更新（Unit 2機能追記）

---

## Story Traceability
| Story | Implemented In |
|---|---|
| US-08: 結果詳細 | Step 5 (ResultsDetail) |
| US-09: アカウント登録 | Step 1, 3 (Auth config, AuthPage) |
| US-10: ログイン | Step 1, 3 (Auth config, AuthPage) |
| US-11: 履歴一覧 | Step 4 (HistoryPage, HistoryList) |
| US-12: 推移グラフ | Step 4 (HistoryChart) |
