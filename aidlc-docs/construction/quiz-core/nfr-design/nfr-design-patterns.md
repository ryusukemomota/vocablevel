# NFR Design Patterns - Unit 1: Quiz Core

## Performance Patterns

### P-01: Lambda Warm-up Strategy
- **Pattern**: Provisioned Concurrency不使用（コスト優先）
- **Mitigation**: Lambda関数を軽量に保つ（バンドルサイズ最小化）
- **Implementation**: 
  - ESBuild + tree shaking
  - 依存ライブラリ最小化（AWS SDK v3 modular import）
  - Cold start 目標: < 1s

### P-02: DynamoDB Query Optimization
- **Pattern**: Single Table Design風のアクセスパターン最適化
- **Implementation**:
  - Word テーブル: Partition Key = `level`, Sort Key = `id` → レベル指定クエリが高速
  - QuizAnswer テーブル: Partition Key = `sessionId`, Sort Key = `questionIndex` → セッション内の回答を順序付きで取得
  - GSI: UserResult に `userId` + `completedAt` の GSI → ユーザー別結果照会

### P-03: Frontend Bundle Optimization
- **Pattern**: Code Splitting + Lazy Loading
- **Implementation**:
  - ResultsPage は React.lazy() でロード（クイズ中は不要）
  - チャートライブラリは結果ページのみで動的 import
  - Vite の rollupOptions で自動チャンク分割

---

## Resilience Patterns

### R-01: API Call Retry
- **Pattern**: Exponential Backoff with Jitter
- **Implementation**:
  - TanStack Query の retry 設定（3回、backoff: 1s → 2s → 4s）
  - submitAnswer 失敗時: ユーザーに再送信ボタン表示
  - ネットワーク切断検出: オンラインステータス表示

### R-02: Graceful Degradation
- **Pattern**: Progressive Enhancement
- **Implementation**:
  - Lambda タイムアウト時: フロントエンドでフォールバックメッセージ
  - DynamoDB スロットリング: AppSync の自動リトライに任せる
  - 結果保存失敗: ローカルに一時保存、次回アクセス時にリトライ

### R-03: Session Recovery
- **Pattern**: Idempotent Operations
- **Implementation**:
  - submitAnswer は冪等（同じ questionIndex への二重送信は無視）
  - セッションIDベースで状態を一意に管理
  - ブラウザリロード時: sessionId がlocalStorageにあれば復帰不要（中断再開なしの仕様）

---

## Security Patterns

### S-01: Server-Side Logic Protection
- **Pattern**: Business Logic in Lambda（フロントエンドに秘密を置かない）
- **Implementation**:
  - 正解情報はフロントエンドに事前送信しない
  - submitAnswer のレスポンスで初めて正解を返す
  - 次の問題の正解は Lambda 内で保持

### S-02: Authorization Model
- **Pattern**: AppSync Authorization Rules
- **Implementation**:
  - Word テーブル: public read（認証不要で読み取り可）
  - QuizSession/Answer: owner-based（作成者のみアクセス）
  - ゲストセッション: セッションID認証（短命トークン）

---

## Scalability Patterns

### SC-01: Stateless Lambda
- **Pattern**: Stateless Compute
- **Implementation**:
  - 全状態はDynamoDBに保持
  - Lambda はリクエスト完結型（セッション状態を引数で受け取る）
  - 水平スケーリング可能（同時実行数のみが制約）

### SC-02: DynamoDB On-Demand
- **Pattern**: Auto-scaling Storage
- **Implementation**:
  - On-demand capacity mode（予測不要）
  - 突発的なアクセス増にも自動対応
  - 初期コスト: 使用量に比例（低トラフィック時は低コスト）
