# NFR Requirements - Unit 1: Quiz Core

## Technology Stack（確定済み）

| Layer | Technology | Rationale |
|---|---|---|
| Frontend Framework | React 18 + Vite | Amplify Gen2公式推奨、SPA最適 |
| Language | TypeScript | 型安全、DX向上 |
| UI Library | Amplify UI Components | 認証UI、テーマ統一 |
| Styling | Tailwind CSS | 高速カスタムUI開発 |
| State Management | React hooks + TanStack Query | サーバー状態キャッシュ |
| Backend | AWS Amplify Gen2 | フルスタック一体管理 |
| API | AWS AppSync (GraphQL) | 型安全API自動生成 |
| Database | Amazon DynamoDB | スキーマレス、自動スケーリング |
| Auth | Amazon Cognito | Amplify Auth統合 |
| Functions | AWS Lambda (Node.js) | ビジネスロジック実行 |
| Hosting | Amplify Hosting | CDN + 自動デプロイ |

---

## Performance Requirements

| Metric | Target | Measurement |
|---|---|---|
| 問題表示レスポンス | < 500ms | submitAnswer → 次の問題表示 |
| 初期ページロード | < 3s | LCP (Largest Contentful Paint) |
| テスト完了→結果表示 | < 2s | completeQuizSession → 結果画面 |
| Lambda Cold Start | < 1s | 初回呼び出し時 |
| 同時接続 | 100ユーザー | 初期想定 |

---

## Scalability Requirements

| Aspect | Approach |
|---|---|
| DynamoDB | On-demand capacity（自動スケーリング） |
| Lambda | デフォルト同時実行（1,000） |
| AppSync | 自動スケーリング（マネージド） |
| Frontend | CDN配信（Amplify Hosting） |

---

## Reliability Requirements

| Metric | Target |
|---|---|
| Availability | 99.9%（Amplify/AppSync SLA準拠） |
| Data Durability | 99.999999999%（DynamoDB） |
| Error Handling | Lambda失敗時にフロントエンドでリトライ（最大3回） |

---

## Security Requirements（Baseline — セキュリティ拡張OFF）

| Aspect | Approach |
|---|---|
| 認証 | Cognito（メール+パスワード、Google OAuth） |
| 認可 | AppSync認可ルール（Owner-based + Public read） |
| データ暗号化 | DynamoDB暗号化 at rest（AWS管理キー） |
| 通信暗号化 | HTTPS（Amplify Hosting + AppSync） |
| チート防止 | 適応型ロジックはLambda側で実行、正解はフロントに事前送信しない |

---

## Usability Requirements

| Aspect | Target |
|---|---|
| レスポンシブ | モバイル（375px）〜デスクトップ（1440px） |
| アクセシビリティ | WCAG 2.1 AA目標 |
| 対応ブラウザ | Chrome, Safari, Firefox, Edge（最新2バージョン） |
| オフライン | 非対応（オンライン必須） |

---

## Monitoring & Observability

| Aspect | Tool |
|---|---|
| Lambda エラー | CloudWatch Logs + Metrics |
| API エラー | AppSync CloudWatch統合 |
| Frontend エラー | ブラウザコンソール（初期はシンプルに） |
| パフォーマンス | CloudWatch Lambda Duration |
