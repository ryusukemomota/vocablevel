# Requirements Verification Questions

以下の質問に回答してください。各質問の [Answer]: タグの後に選択肢の文字を記入してください。

---

## Question 1
このアプリのプラットフォームは？

A) Webアプリ（ブラウザで動作）
B) モバイルアプリ（iOS/Android）
C) 両方（Web + モバイル）
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
想定するユーザー層は？

A) 中学生〜高校生（英検3級〜2級レベル）
B) 大学生・社会人（英検準1級〜1級、TOEIC対策）
C) 全レベル対応（初級〜上級まで段階的に出題）
X) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 3
1回のクイズの問題数は？

A) 10問（手軽に測定）
B) 20〜30問（ある程度の精度）
C) 50問以上（高精度な語彙力測定）
D) ユーザーが選べるようにする
X) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 4
出題形式について、「英→日」と「日→英」の両方を1回のクイズに混在させますか？

A) 混在させる（ランダムに両方出る）
B) ユーザーが事前に選択する
C) 両方を別々に実施し、それぞれの結果を出す
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5
語彙データ（単語と意味）はどう準備しますか？

A) 既存の単語リスト・データセットを使用（SVL 12000、NGSLなど）
B) 自分で用意する（独自のリストがある）
C) API等から取得する（辞書APIなど）
D) おまかせ（適切なものを選んでほしい）
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 6
ユーザー認証（ログイン）は必要ですか？

A) 不要（匿名で即プレイ可能）
B) オプショナル（ログインすれば履歴が残る）
C) 必須（ユーザー登録してから利用）
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 7
結果の保存・履歴機能は必要ですか？

A) 不要（その場で結果を表示するだけ）
B) ブラウザのローカルストレージに保存
C) サーバーに保存してログイン後に参照可能
X) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 8
語彙数の推定方法について、どの程度の精度を求めますか？

A) 簡易推定（正答率 × 対象レベルの語彙数で概算）
B) 適応型テスト（正解/不正解に応じて難易度を調整して推定精度を上げる）
C) おまかせ（適切な方法を提案してほしい）
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 9
デザイン・UIのイメージは？

A) シンプル・ミニマル（機能重視）
B) ゲーミフィケーション要素あり（スコア、バッジ、進捗バーなど）
C) おまかせ（使いやすければOK）
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 10: Security Extensions
セキュリティ拡張ルールをこのプロジェクトに適用しますか？

A) はい — すべてのセキュリティルールをブロッキング制約として適用（本番グレードのアプリケーション向け）
B) いいえ — セキュリティルールをスキップ（PoC、プロトタイプ、実験的プロジェクト向け）
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 11: Property-Based Testing Extension
プロパティベーステスト（PBT）ルールをこのプロジェクトに適用しますか？

A) はい — すべてのPBTルールをブロッキング制約として適用
B) 部分的 — 純粋関数とシリアライゼーションのラウンドトリップにのみPBTルールを適用
C) いいえ — PBTルールをスキップ（シンプルなCRUDアプリ、UIのみのプロジェクト向け）
X) Other (please describe after [Answer]: tag below)

[Answer]: C
