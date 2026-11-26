# VocabLevel 日本語訳 Improve: 報告

## 変更ファイル
- `data/vocabulary/words.json`(再生成。スキーマ `word, meaning, level, category, partOfSpeech` は不変)
- `scripts/build-vocabulary-v3.py`(新規。生成手順)
- `scripts/data/meaning-overrides.json`(新規。手動上書き。`null` は除外)
- `scripts/sample-compare.py`(新規)、`scripts/data/sample-compare.md`、`scripts/data/last-build-report.txt`(生成物)
- `data/vocabulary/NOTICE.md`(新規。出典・ライセンス)、`README.md`(再生成手順と Data attribution を追記)
- `src/lib/words.ts` は変更なし。`amplify/`, `aidlc-docs/`, `legacy-amplify/` も未変更。

## 語数
11,961語 → **4193語**(各レベル 349〜350語、全12レベルとも50問に十分)。
L1: 350 / L2: 350 / L3: 350 / L4: 350 / L5: 350 / L6: 349 / L7: 349 / L8: 349 / L9: 349 / L10: 349 / L11: 349 / L12: 349
頻度順位 40,000 位以内、3文字以上の英単語のみ対象。
除外理由(順位40,000以内): 辞書に1語gloss無し 21,620 / スコア不足(強い優先度タグなし等) 11,308 / カタカナのみ 2,342 / 手動除外 142 / 欧文・数字を含む 234 / 11字超 66 / ストップワード・外来語 48 / 同一訳の重複 47。

## 問題例の前後比較
| 英単語 | 旧 | 新 |
|---|---|---|
| information | ねた | 情報 |
| see | - | 見る |
| now | - | 今 |
| page | 給仕 | ページ |
| can | 宜しい | (除外) |
| free | フリーダム | 自由な |
| corrupt | 生臭い | 腐敗した |
| damned | 生き | (除外) |
| affected | 気障 | (除外) |
| trips | 知的所有権の貿易関連の側面に関する協定 | (除外) |
| chi | - | (除外) |
| wording | 言い方 | 言葉遣い |

(see, now, chi は HEAD の旧 words.json に存在せず、"-" と表記。)

## レベル別ランダム抽出(seed 42、各レベル30語)
全12レベル分は `scripts/data/sample-compare.md`(旧→新、および旧データから落ちた語と理由を含む)。Level 5 の抜粋:

| word | old | new |
|---|---|---|
| acting | 演技 | 演技 |
| bone | 硬骨 | 骨 |
| convenient | 簡便 | 便利 |
| crash | クラッシュ | 激突 |
| detection | 検出 | 検出 |
| dust | 汚物 | ほこり |
| emotional | 主情的 | 感情的 |
| emphasis | アクセント | 力点 |
| examine | (not in old) | 調べる |
| experiment | 試み | 実験 |
| formation | フォーメーション | 形成 |
| intellectual | インテレクチュアル | 知的 |
| interpretation | 解釈 | 解釈 |
| mainly | 概ね | 主として |
| partial | パーシャル | 部分的 |
| passenger | お客さん | 乗客 |

## 未決事項の対応
- **改善方法とデータソース**: JMdict_e のみ使用。ke_pri/re_pri の優先度、sense の順位、gloss の先頭/単独、misc タグ(古語・俗語・卑語・敬語等)で候補をスコア化し最良を採用。レビュー指摘(data→素子, program→献立 等)を受け、上書き表を持たない語は「news1/ichi1/spec1/gai1 の強い優先度タグを持つエントリの第1語義・第1gloss」である候補だけを採用する条件を全語に追加(STRICT_RANK)。別の英和辞書は併用せず(入手容易なものが無くライセンス負担が増えるため)。手動上書き表で補正。
- **落とすか**: 落とす。閾値 8 未満と強い優先度条件を満たさない語は削除し、深い順位からの補充はしない(終盤の変な単語を避けるため)。総語数は 12,000 から 4193 に減った(旧版 7,733 は低品質な訳が高頻度語に残ったため、強い優先度条件で絞った)。上書き表は約 712 件(高頻度の約1,000語は L1-2 を全件目視して修正)。レベルは生存語を頻度順に均等12分割。
- **カタカナのみの訳**: 候補段階で除外。非カタカナ候補が無ければ語を削除。上書き表で明示した自然な外来語(ページ、コンピューター、カップ等)のみ許可。
- **同義語・類義**: 同一の日本語文字列の重複は解消済み(47語が次候補に切替または削除)。異なる文字列の類義語(例: 同義の別表現)の検出には類語辞書が必要なため今回は未対応。
- **スクリプト化**: `scripts/build-vocabulary-v3.py` で再現可能(標準ライブラリのみ、決定的、元データは自動ダウンロード)。
- **ライセンス**: JMdict は CC BY-SA 4.0。`data/vocabulary/NOTICE.md` と README に表記。words.json は派生物として CC BY-SA 4.0。JSON スキーマは変えず、UI フッターは対象外。公開時は UI にも表記するのが望ましい。

## 検証
- `python3 scripts/build-vocabulary-v3.py`: 成功(4193語)。スキーマ5項目、word 一意、meaning 一意、上書き以外のカタカナのみ 0 件を確認。
- `npm run build`: 成功(tsc と vite build)。
- `npm run test:run`: テストファイルが無く "No test files found" で終了コード1(既存状態、今回の変更とは無関係)。
- `npm run dev` でのブラウザ操作(レベル選択から50問、結果画面)は、この環境では実施していない。代わりに全レベルが349語以上あることをデータで確認した。
