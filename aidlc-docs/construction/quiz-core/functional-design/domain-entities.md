# Domain Entities - Unit 1: Quiz Core

## Entity: Word
語彙データの1単語を表す。

| Field | Type | Description |
|---|---|---|
| id | String (UUID) | 一意識別子 |
| word | String | 英単語 |
| meaning | String | 日本語の意味（主要な1つ） |
| level | Int (1-12) | 難易度レベル（SVL準拠） |
| category | String | カテゴリ（academic, daily, business等） |
| partOfSpeech | String | 品詞（noun, verb, adjective等） |

**ビジネスルール**:
- レベル1が最も易しい（中学基礎）、レベル12が最も難しい（英検1級超）
- 各レベルに約1,000語を配置（計12,000語）

---

## Entity: QuizSession
1回のテストセッションを表す。

| Field | Type | Description |
|---|---|---|
| id | String (UUID) | セッション識別子 |
| userId | String? | ユーザーID（未認証ならnull） |
| status | Enum | IN_PROGRESS / COMPLETED / ABANDONED |
| selfAssessedLevel | Int (1-12) | ユーザー自己申告レベル |
| currentEstimatedLevel | Float | 現在の推定レベル（リアルタイム更新） |
| totalQuestions | Int | 総問題数（固定50） |
| currentQuestionIndex | Int | 現在の問題番号（0-indexed） |
| correctCount | Int | 正答数 |
| startedAt | DateTime | 開始日時 |
| completedAt | DateTime? | 完了日時 |

---

## Entity: QuizAnswer
1問ごとの回答記録。

| Field | Type | Description |
|---|---|---|
| id | String (UUID) | 回答識別子 |
| sessionId | String | セッションID（FK） |
| questionIndex | Int | 問題番号（0-49） |
| wordId | String | 出題された単語ID（FK） |
| questionType | Enum | EN_TO_JP / JP_TO_EN |
| selectedAnswer | String | ユーザーが選択した回答 |
| correctAnswer | String | 正解 |
| isCorrect | Boolean | 正解かどうか |
| wordLevel | Int | 出題単語のレベル |
| answeredAt | DateTime | 回答日時 |

---

## Entity: UserResult
テスト完了時の結果サマリー。

| Field | Type | Description |
|---|---|---|
| id | String (UUID) | 結果識別子 |
| sessionId | String | セッションID（FK） |
| userId | String? | ユーザーID |
| estimatedVocabulary | Int | 推定語彙数 |
| accuracy | Float | 全体正答率（0.0〜1.0） |
| confidenceScore | Float | 推定の信頼度（0.0〜1.0） |
| levelBreakdown | JSON | レベル別正答率 |
| weakCategories | String[] | 弱点カテゴリ一覧 |
| advice | JSON | 生成されたアドバイス |
| completedAt | DateTime | テスト完了日時 |

---

## Entity Relationships

```
Word (1) ──── (*) QuizAnswer
                     |
                     (* belongs to 1)
                     |
QuizSession (1) ──── (*) QuizAnswer
      |
      (1 produces 0..1)
      |
UserResult (1) ──── (1) QuizSession
```

- QuizSession は 50個の QuizAnswer を持つ
- QuizSession 完了時に 1つの UserResult が生成される
- QuizAnswer は 1つの Word を参照する
- Word は複数の QuizAnswer から参照される（異なるセッション）
