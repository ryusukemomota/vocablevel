# Functional Design Plan - Unit 1: Quiz Core

## Plan Overview
クイズ基盤の詳細ビジネスロジック設計。適応型テストアルゴリズム、語彙数推定、アドバイス生成のルールを定義する。

---

## Clarifying Questions

### Question 1
適応型テストの初期レベルはどこから開始しますか？

A) 中間レベル（Level 6/12）から開始して上下に探索
B) 低レベルから開始して上に探索
C) ユーザーに自己申告させてそこから開始
X) Other (please describe after [Answer]: tag below)

[Answer]: C

### Question 2
50問の内訳はどうしますか？

A) 固定50問（全員同じ問題数）
B) 最低30問〜最大60問（収束したら早期終了可）
C) おまかせ（適切な方式を提案）
X) Other (please describe after [Answer]: tag below)

[Answer]: C

### Question 3
誤答選択肢の生成方法は？

A) 同じレベル帯の別単語の意味を使う（紛らわしい選択肢）
B) ランダムなレベルから選ぶ（易しめの選択肢）
C) おまかせ
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Execution Plan

### Step 1: Domain Entities
- [x] Word, QuizSession, QuizAnswer, UserResult のエンティティ詳細定義
- [x] エンティティ間の関係を明確化
- [x] domain-entities.md に出力

### Step 2: Business Logic Model
- [x] 適応型テストアルゴリズムの詳細フロー
- [x] 語彙数推定の計算ロジック
- [x] アドバイス生成ルール
- [x] business-logic-model.md に出力

### Step 3: Business Rules
- [x] 難易度調整ルール（正解時/不正解時の変動幅）
- [x] 誤答選択肢生成ルール
- [x] 推定語彙数の計算式
- [x] アドバイスのテンプレートとトリガー条件
- [x] business-rules.md に出力

### Step 4: Frontend Components
- [x] Quiz Module のコンポーネント構造詳細
- [x] Results Module のコンポーネント構造詳細
- [x] 状態管理フロー
- [x] frontend-components.md に出力
