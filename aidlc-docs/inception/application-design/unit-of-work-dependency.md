# Unit of Work Dependencies - VocabLevel

## Dependency Matrix

| Unit | Depends On | Dependency Type |
|---|---|---|
| Unit 1: Quiz Core | — (独立) | — |
| Unit 2: Auth & History | Unit 1 | データスキーマ、クイズフロー |
| Unit 3: Gamification | Unit 1, Unit 2 | クイズ完了イベント、ユーザーID |

## Implementation Order

```
Unit 1: Quiz Core
        |
        v
Unit 2: Auth & History
        |
        v
Unit 3: Gamification
```

**順序は厳密（Sequential）**:
- Unit 2 はUnit 1のデータスキーマ（QuizSession, UserResult）に依存
- Unit 3 はUnit 2のユーザー認証（userId）に依存

---

## Shared Resources

### Amplify Data Schema（resource.ts）
- Unit 1で初期スキーマを定義（Word, QuizSession, QuizAnswer, UserResult）
- Unit 2で認可ルール追加 + Badge/UserBadge追加はUnit 3
- **注意**: スキーマは1ファイルで管理。各Unit追加時にスキーマを拡張

### Amplify Auth（resource.ts）
- Unit 1: 不要（ゲストのみ）
- Unit 2: Auth設定追加（Cognito + Google OAuth）
- Unit 3: 変更なし

### Frontend Shared
- `src/components/common/` — 共通UIコンポーネント（ボタン、カード、ローディング）
- `src/utils/` — ユーティリティ関数
- Tailwind CSS テーマ設定

---

## Integration Points

| From | To | Interface | Timing |
|---|---|---|---|
| Quiz Module | adaptiveEngine Lambda | GraphQL Mutation | 各問題回答時 |
| Quiz Module | estimateVocabulary Lambda | GraphQL Mutation | テスト完了時 |
| Results Module | generateAdvice Lambda | GraphQL Mutation | テスト完了時 |
| Auth Module | QuizSession/UserResult | migrateGuestResults | ログイン時 |
| Quiz完了 | checkBadges Lambda | GraphQL Mutation | テスト完了時（Unit 3） |
