# Story Generation Plan - VocabLevel

## Plan Overview
英語語彙力測定クイズWebアプリのユーザーストーリーを、ユーザージャーニーベースで作成する。

---

## Clarifying Questions

以下の質問に回答してください。各質問の [Answer]: タグの後に選択肢の文字を記入してください。

### Question 1
ストーリーの粒度（1ストーリーのサイズ感）はどのレベルが望ましいですか？

A) 大きめ（エピック単位、例: 「ユーザーとしてクイズを受けたい」）
B) 中程度（フィーチャー単位、例: 「ユーザーとして英→日クイズに回答したい」）
C) 細かめ（タスク寄り、例: 「ユーザーとして選択肢をタップして回答を送信したい」）
X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 2
匿名ユーザーとログインユーザーで、クイズ体験自体に差をつけますか？

A) クイズ体験は同じ。差は結果の保存のみ
B) ログインユーザーには追加機能あり（例: 弱点分析、学習計画）
C) 匿名は体験版（問題数制限）、ログインでフル機能
X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 3
バッジ・実績システムについて、どの程度充実させたいですか？

A) 最低限（5〜10種類のシンプルなバッジ）
B) 中程度（20〜30種類、レベル段階あり）
C) 充実（50種類以上、実績ツリー、限定バッジなど）
X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 4
テスト結果の「語彙増強アドバイス」はどの程度詳しくしたいですか？

A) 簡潔（レベルに応じた1〜2行の推奨）
B) 中程度（弱点分野の指摘 + 推奨学習リソース3〜5個）
C) 詳細（弱点分析 + 学習計画 + おすすめ教材 + 次回目標設定）
X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 5
テスト途中での中断・再開機能は必要ですか？

A) 不要（途中でやめたらリセット）
B) ログインユーザーのみ再開可能
C) 全ユーザーが再開可能（ローカルストレージで状態保持）
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Execution Plan

### Step 1: Persona Definition
- [x] 主要ペルソナを定義（匿名ユーザー、ログインユーザー、初級〜上級レベル別）
- [x] 各ペルソナの動機、ゴール、ペインポイントを記述
- [x] personas.md に出力

### Step 2: Core Quiz Stories
- [x] クイズ開始〜回答〜完了までのユーザージャーニーをストーリー化
- [x] 英→日 / 日→英の出題形式ストーリー
- [x] 適応型難易度調整のストーリー
- [x] 各ストーリーに受け入れ基準を付与

### Step 3: Results & Estimation Stories
- [x] 語彙数推定結果表示のストーリー
- [x] アドバイス表示のストーリー
- [x] 結果共有（SNS等）のストーリー（オプショナル）

### Step 4: Authentication & History Stories
- [x] 匿名プレイのストーリー
- [x] ログイン/登録のストーリー
- [x] 結果履歴参照のストーリー
- [x] 推移グラフ表示のストーリー

### Step 5: Gamification Stories
- [x] バッジ獲得のストーリー
- [x] 進捗バー表示のストーリー
- [x] スコア表示のストーリー

### Step 6: Verification
- [x] 全ストーリーがINVEST基準を満たすか検証
- [x] ペルソナとストーリーのマッピング確認
- [x] stories.md に出力
