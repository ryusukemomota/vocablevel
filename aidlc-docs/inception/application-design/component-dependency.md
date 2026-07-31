# Component Dependencies - VocabLevel

## Dependency Matrix

| Component | Depends On |
|---|---|
| App Shell | Auth Module, React Router |
| Quiz Module | QuizService, Amplify Data Client |
| Results Module | ResultsService, Amplify Data Client |
| History Module | ResultsService, Amplify Data Client, Auth |
| Gamification Module | BadgeService, Amplify Data Client, Auth |
| Auth Module | Amplify Auth (Cognito) |
| QuizService | AppSync API → adaptiveEngine Lambda |
| ResultsService | AppSync API → DynamoDB |
| BadgeService | AppSync API → checkBadges Lambda |
| adaptiveEngine | DynamoDB (Word table) |
| estimateVocabulary | DynamoDB (QuizAnswer table) |
| generateAdvice | 推定結果データ（estimateVocabularyの出力） |
| checkBadges | DynamoDB (Badge, UserBadge, UserResult tables) |

---

## Data Flow

### クイズ実行フロー
```
User → QuizStart → [startQuizSession mutation]
                        → AppSync → DynamoDB (QuizSession create)
                        → adaptiveEngine Lambda → DynamoDB (Word query)
                        → Response: firstQuestion

User → QuizQuestion → [submitQuizAnswer mutation]
                        → AppSync → adaptiveEngine Lambda
                            → DynamoDB (QuizAnswer write)
                            → DynamoDB (Word query for next)
                        → Response: isCorrect + nextQuestion

User → (50問完了) → [completeQuizSession mutation]
                        → AppSync → estimateVocabulary Lambda
                            → DynamoDB (QuizAnswer read all)
                            → 語彙数推定計算
                        → generateAdvice Lambda
                            → アドバイス生成
                        → checkBadges Lambda
                            → DynamoDB (Badge conditions check)
                            → DynamoDB (UserBadge write)
                        → DynamoDB (UserResult write)
                        → Response: QuizResult
```

### 認証フロー
```
Guest User → QuizStart → Quiz → Results (表示のみ、保存なし)
                                    ↓
                            「結果を保存しますか？」
                                    ↓
Guest → SignUp/SignIn → [migrateGuestResults mutation]
                            → DynamoDB (QuizSession, UserResult に userId 付与)
```

### 履歴参照フロー
```
Logged-in User → HistoryList → [listQuizResults query]
                                    → AppSync → DynamoDB
                                    → Response: QuizResult[]

Logged-in User → HistoryChart → [listQuizResults query (all)]
                                    → フロントエンドでグラフ描画
```

---

## Authorization Rules (Amplify Data)

| Model | Owner | Authenticated | Guest |
|---|---|---|---|
| Word | — | Read | Read |
| QuizSession | CRUD | — | Create/Read (own session only) |
| QuizAnswer | CRUD | — | Create/Read (own session only) |
| UserResult | CRUD | — | Read (own, temporary) |
| Badge | — | Read | Read |
| UserBadge | Read | — | — |

---

## Component Communication Patterns

### Frontend → Backend
- **Amplify Data Client** (`generateClient<Schema>()`) で型安全にGraphQL呼び出し
- **Real-time**: 不要（クイズはリクエスト/レスポンス型）

### Lambda → Lambda
- 直接呼び出しなし（各Lambdaは独立、AppSyncのpipeline resolverで順序制御）

### State Management
- **ローカル状態**: React useState/useReducer（クイズ進行中の状態）
- **サーバー状態**: TanStack Query or Amplify Data hooks（キャッシュ + 再取得）
- **認証状態**: Amplify Auth Hub（イベントリスニング）
