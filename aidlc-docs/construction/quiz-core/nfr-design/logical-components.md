# Logical Components - Unit 1: Quiz Core

## Infrastructure Component Map

```
+-------------------------------------------+
|           Amplify Hosting (CDN)           |
|  React SPA (Static Assets)               |
+-------------------------------------------+
                    |
                    | HTTPS
                    v
+-------------------------------------------+
|           AWS AppSync (GraphQL)           |
|                                           |
|  Auth: Cognito User Pool + API Key(guest) |
|  Resolvers:                               |
|    - DynamoDB Direct Resolvers (CRUD)     |
|    - Lambda Resolvers (Business Logic)    |
+-------------------------------------------+
         |                    |
         v                    v
+-----------------+  +---------------------+
| DynamoDB Tables |  | Lambda Functions    |
|                 |  |                     |
| - Word          |  | - adaptiveEngine    |
| - QuizSession   |  | - estimateVocab     |
| - QuizAnswer    |  | - generateAdvice    |
| - UserResult    |  +---------------------+
+-----------------+
```

---

## Logical Components Detail

### 1. CDN Layer（Amplify Hosting）
- **Purpose**: 静的アセット配信、グローバルエッジキャッシュ
- **Configuration**: 
  - Cache-Control: public, max-age=31536000 (immutable assets)
  - HTML: no-cache (always fresh)
  - SPA fallback: index.html

### 2. API Layer（AppSync）
- **Purpose**: GraphQL エンドポイント、認証・認可の統合ポイント
- **Auth Modes**:
  - Primary: Cognito User Pool（ログインユーザー）
  - Secondary: API Key（ゲストアクセス用、90日ローテーション）
- **Resolvers**:
  - Direct DynamoDB resolvers: getWordsByLevel, listQuizResults
  - Lambda resolvers: startQuizSession, submitQuizAnswer, completeQuizSession

### 3. Compute Layer（Lambda）
- **Runtime**: Node.js 20.x
- **Memory**: 256MB（ビジネスロジックは軽量計算のみ）
- **Timeout**: 10s（通常は1s以内で完了）
- **Architecture**: arm64（コスト20%削減）
- **Bundling**: ESBuild（Amplify Gen2デフォルト）

### 4. Data Layer（DynamoDB）
- **Capacity**: On-demand（auto-scaling）
- **Encryption**: AWS managed keys (default)
- **Backup**: Point-in-time recovery enabled
- **Tables + Access Patterns**:

| Table | PK | SK | GSI | Main Query |
|---|---|---|---|---|
| Word | level | id | — | レベル指定で単語取得 |
| QuizSession | id | — | userId-completedAt | セッション取得 / ユーザー別履歴 |
| QuizAnswer | sessionId | questionIndex | — | セッション内回答一括取得 |
| UserResult | id | — | userId-completedAt | ユーザー別結果照会 |

### 5. Auth Layer（Cognito）
- **User Pool**: メール+パスワード、Google OAuth
- **Guest Access**: API Keyモード（Cognito Identity Pool不使用、シンプルに）
- **Token**: JWT（1時間有効、自動リフレッシュ）

---

## Data Flow Sequence（Happy Path）

```
1. [Frontend] POST /graphql → startQuizSession
2. [AppSync] → Lambda:adaptiveEngine(selfAssessedLevel)
3. [Lambda] → DynamoDB:Query(Word, level=N)
4. [Lambda] → DynamoDB:PutItem(QuizSession)
5. [Lambda] ← return {session, firstQuestion}
6. [AppSync] ← return
7. [Frontend] ← display question

--- 50回ループ ---
8. [Frontend] POST /graphql → submitQuizAnswer
9. [AppSync] → Lambda:adaptiveEngine(sessionState)
10. [Lambda] → DynamoDB:PutItem(QuizAnswer)
11. [Lambda] → DynamoDB:Query(Word, level=adjustedLevel)
12. [Lambda] ← return {isCorrect, nextQuestion}
13. [Frontend] ← display feedback + next question

--- ループ終了 ---
14. [Frontend] POST /graphql → completeQuizSession
15. [AppSync] → Lambda:estimateVocabulary(sessionId)
16. [Lambda] → DynamoDB:Query(QuizAnswer, sessionId)
17. [Lambda] → calculate estimation
18. [Lambda] → Lambda:generateAdvice(estimation)
19. [Lambda] → DynamoDB:PutItem(UserResult)
20. [Lambda] ← return {result}
21. [Frontend] ← display results page
```
