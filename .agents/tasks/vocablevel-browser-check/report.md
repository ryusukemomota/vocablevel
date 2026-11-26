# VocabLevel ブラウザ確認レポート

対象: main (HEAD f163d65)。確認のみで、コード・データは変更していない。

## 実施方法
- Playwright (playwright-core を /tmp/pw に導入、プロジェクトの package.json は未変更) + 実機の Google Chrome (headless)。
- 「amplify_outputs.json が存在しない状態」を再現するため、リポジトリを /tmp/vl-copy に複製 (amplify_outputs.json, dist, .git, node_modules を除外。node_modules はシンボリックリンク) し、そこで `npm run dev -- --port 5199` を起動した。元のワークツリーの amplify_outputs.json (gitignore対象) には触れていない。src 内に amplify_outputs への参照はない。
- 50問通しを3回実施 (各回 新規ブラウザコンテキスト、全50問回答):
  - desktop (1280x800): 開始Lv5、正誤を混ぜて Lv4〜12 が出題された。正答 29/50
  - mobile (375x667): 開始Lv3、Lv3〜12。正答 26/50
  - low (1280x800): 開始Lv1、正解を少なくして低レベル中心 (Lv1が28問、Lv1〜6)。正答 17/50
- 正解の判定は data/vocabulary/words.json との照合と、画面の「正解！/不正解」表示で行った。

## 結果
| # | 項目 | 結果 | 根拠 |
|---|---|---|---|
| 1 | amplify_outputs.json なしで `npm run dev` が動く | OK | 複製 (同ファイルなし) で Vite が約0.4秒で起動し、全ページが表示された |
| 2 | / → /assess → レベル選択 → テスト開始 → /quiz 50問 → 結果 | OK | 3回とも「n / 50問」が50まで進み、/results/<uuid> に遷移した |
| 3 | 重複なし / 英→日・日→英の両方 / 選択肢5つ・正解1つ | OK | 3回150問で重複単語0。選択肢は全問5つで重複なし。words.json 上の正解候補は全問ちょうど1つ。タイプ比率は desktop EN→JP 20 / JP→EN 30、mobile 19/31、low 28/22 |
| 4 | 結果画面に推定語彙数・正答率・アドバイス | OK | 推定語彙数、正答率、信頼度、学習アドバイス (弱点分野・おすすめ学習法) が表示された。ただし下記「所見A」を参照 |
| 5 | /history 表示とクリックで結果画面、/auth・/badges リダイレクト | OK | 履歴に語彙数・正答率・日付が出て、クリックで /results/<id> が開き results-summary が表示された。/auth と /badges はどちらも / に遷移した。localStorage キーは `vocablevel.history.v1` のみ |
| 6 | Console に赤エラーなし | OK | error と pageerror は0件。warning は React Router v7 future flag の2種類のみ (従来から出ているもの) |
| 7 | 375px / デスクトップで画面確認とスクリーンショット | OK | 下記。最下部までスクロールしても固定ボタンの中心点が elementFromPoint でボタン自身を指し、クリックで開始できた (375x667、1280x800 とも、スクロール前も同様)。レイアウト崩れは確認できなかった (所見Bは軽微) |
| 8 | 出題内容と日本語訳の確認 | NG (訳の問題あり) | 下記の問題一覧を参照 |

総合: 動作面は OK。訳の質に NG 項目あり。

## スクリーンショット
保存先: `/Users/ryumomo/Documents/vocablevel/.agents/tasks/vocablevel-browser-check/screenshots/`
- `{desktop,mobile,low}-1-home.png` トップ
- `*-2-assess.png`, `*-2b-assess-scrolled.png` レベル選択 (最下部へスクロール後・固定ボタン)
- `*-3-quiz-q1.png`, `q25`, `q50`, `*-3b-quiz-feedback.png` クイズ
- `*-4-results.png`, `*-4-results-full.png` 結果
- `*-5-history.png`, `*-6-results-from-history.png` 履歴と履歴からの結果

## 所見 (訳以外)
- A. 推定語彙数がレベルの粗い換算になっている。mobile (正答率52%、後半は Lv7〜9 付近) と desktop (58%) の両方が「12,000語」と表示された。「正答数が60%以上のレベルのうち最高のもの×1000」という計算 (QuizContext) のため、途中でLv12を1〜2問正解すると語彙数が最大になる。low 回は 6,000語。弱点分野は常に「全体的にバランス良好」で、信頼度は常に 70% (固定値)。
- B. 375x667 では5つ目の選択肢が最初は画面外で、スクロールが必要。押せなくはない。
- C. 結果画面の履歴日付が `2026/11/26` と表示された。実行環境の日付なので、問題かは未確認。

## 日本語訳・選択肢の問題一覧
各回の全50問を確認した。以下は不自然、または誤解を招く例。

### 訳が不自然・不正確 (表示された正解)
| 英単語 | 表示された訳 | 問題 |
|---|---|---|
| punishment | 受刑 | 「受刑」は刑に服すること。「罰、処罰」が自然 |
| fortune | 財 | 単独だと不自然。「運」「財産」が自然 (他の選択肢から消去法でしか選べない) |
| composition | 合成 | 「構成、作文、作曲」が主な意味 |
| facts | 内実 | 「事実」が自然 |
| benefit | 益 | 単独では不自然。「利益、恩恵」 |
| master | 達人 | 基本義は「主人、修士、名人」 |
| headquarters | 司令部 | 一般には「本部、本社」 |
| systematic | 組織的 | 「体系的」が自然 |
| parallelism | 平行 | 「並行、対句法」など。名詞形が不自然 |
| bearing (日→英 方位) | 方位 | 「方位」の英訳が bearing は特殊。direction が自然 |
| 中継ぎ (日→英) | joining | 「中継ぎ」は野球の救援など。joining は意味がずれる |
| 替わる | succeed | 「替わる」の訳として不自然 (replace/change) |
| 突出 | projection | 「突出」は protrusion / stand out が近い |
| 合理 | rationality | 「合理」単独の語は不自然 (合理的/合理性) |
| 小僧 | youngster | 「小僧」は apprentice / brat が近い |
| 可 | acceptable | 1文字で意味が特定しにくい。Lv1〜3 の出題にも出た |
| 賞牌 | medal | 非常に稀な語で、選択肢の英語は一般的 |
| 回生 | resurrection | 「回生」は revival / regeneration。resurrection は宗教的 |
| 公明 | fairness | 「公明正大」の一部で、単独では不自然 |
| 寿 | congratulations | 「寿」は longevity / 祝い。congratulations は不自然 |
| 住 | dwelling | 「住」単独の語は不自然 |
| recapture | 奪還 | 意味は合うが堅い |

### 紛らわしい選択肢 (正解が複数あるように見える)
| 問題 | 選択肢 | 問題 |
|---|---|---|
| E→J deliver | 届ける / 送付 | どちらも deliver の訳として成立する (正解は「届ける」) |
| E→J tell | 伝える / 通知 | どちらも成立する (正解は「伝える」) |
| J→E 治癒 | healing (正解) / 他は無関係 | 問題なし。ただし「治す」(cure) と「治癒」(healing) が同じ回に連続し、ほぼ同義 |

### 表示崩れ
なし。

### 1文字の日本語プロンプト
住、可、釘、炎、霊、鬼、肘、寿、体、脳、例、西。意味が曖昧になりやすいのは「住」「可」「寿」。

## プロセス
開発サーバー (PID は /tmp/vl-dev.pid) とブラウザは終了済み。
