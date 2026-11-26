# VocabLevel 日本語訳 Improve: 報告

## 変更ファイル
- `data/vocabulary/words.json`(再生成。スキーマ `word, meaning, level, category, partOfSpeech` は不変)
- `scripts/build-vocabulary-v3.py`(新規。生成手順)
- `scripts/data/meaning-overrides.json`(新規。手動上書き。`null` は除外)
- `scripts/sample-compare.py`(新規)、`scripts/data/sample-compare.md`、`scripts/data/last-build-report.txt`(生成物)
- `data/vocabulary/NOTICE.md`(新規。出典・ライセンス)、`README.md`(再生成手順と Data attribution を追記)
- `src/lib/words.ts` は変更なし。`amplify/`, `aidlc-docs/`, `legacy-amplify/` も未変更。

## 語数
11,961語 → **7,733語**(各レベル 644〜645語、全12レベルとも50問に十分)。
L1-5: 645 / L6-12: 644。頻度順位 40,000 位以内、3文字以上の英単語のみ対象。

除外理由(順位40,000以内): 辞書に1語gloss無し 21,620 / スコア不足 6,421 / カタカナのみ 2,342 / 同一訳の重複 1,529 / 欧文・数字を含む 234 / 11字超 66 / ストップワード・外来語 48 / 手動除外 7。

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
| achievement | 貫徹 | 功績 |
| advocacy | 鼓吹 | 主唱 |
| alien | エイリアン | 外国人 |
| assault | 殴り込み | 暴行 |
| ban | 禁止 | 差し止め |
| brad | 切り釘 | 釘 |
| climbing | クライミング | 上り |
| crucial | 肝要 | 大切 |
| curve | 曲がり目 | 曲線 |
| dancing | ダンシング | 舞踊 |
| dialogue | ダイアログ | 対話 |
| dimension | ディメンション | 大小 |
| doll | 偶人 | 人形 |
| explicit | 明白 | 明快 |
| gains | 潤い | 利益 |
| grass | 芝生 | 草 |
目視確認で明らかな不適訳(参する, 利, 崎, 壊れた→だめ 等)を overrides に追加済み。古語・俗語・敬語は減ったが、「rules→規則」のような近い語義の選択や「unclear→不明」のような意訳は残りうる。

## 未決事項の対応
- **改善方法とデータソース**: JMdict_e のみ使用。ke_pri/re_pri の優先度、sense の順位、gloss の先頭/単独、misc タグ(古語・俗語・卑語・敬語等)で候補をスコア化し最良を採用。別の英和辞書は併用せず(入手容易なものが無くライセンス負担が増えるため)。手動上書き表で補正。
- **落とすか**: 落とす。閾値 8 未満は削除し、深い順位からの補充はしない(終盤の変な単語を避けるため)。総語数は 12,000 から 7,733 に減った。レベルは生存語を頻度順に均等12分割。
- **カタカナのみの訳**: 候補段階で除外。非カタカナ候補が無ければ語を削除。上書き表で明示した自然な外来語(ページ、コンピューター、カップ等)のみ許可。
- **同義語・類義**: 同一の日本語文字列の重複は解消済み(1,529語が次候補に切替または削除)。異なる文字列の類義語(例: 同義の別表現)の検出には類語辞書が必要なため今回は未対応。
- **スクリプト化**: `scripts/build-vocabulary-v3.py` で再現可能(標準ライブラリのみ、決定的、元データは自動ダウンロード)。
- **ライセンス**: JMdict は CC BY-SA 4.0。`data/vocabulary/NOTICE.md` と README に表記。words.json は派生物として CC BY-SA 4.0。JSON スキーマは変えず、UI フッターは対象外。公開時は UI にも表記するのが望ましい。

## 検証
- `python3 scripts/build-vocabulary-v3.py`: 成功(7,733語)。スキーマ5項目、word 一意、meaning 一意、上書き以外のカタカナのみ 0 件を確認。
- `npm run build`: 成功(tsc と vite build)。
- `npm run test:run`: テストファイルが無く "No test files found" で終了コード1(既存状態、今回の変更とは無関係)。
- `npm run dev` でのブラウザ操作(レベル選択から50問、結果画面)は、この環境では実施していない。代わりに全レベルが644語以上あることをデータで確認した。
