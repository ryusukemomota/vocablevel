# 不正解時の揺れ・振動 + オン/オフ

## 変更ファイル
- src/lib/feedbackEffects.ts (新規): 設定の保存/読込、vibrate 呼び出し (パターン [200,60,200,60,300] = 計820ms)
- src/pages/QuizPage.tsx: トグル追加、不正解時に vibrate、間違えた選択肢に揺れクラス
- tailwind.config.js: `shake-strong` animation (0.6s, translateX ±10px/±7px のみ)
- .agents/tasks/vocablevel-shake-vibrate/: report, スクリーンショット, 検証スクリプト (shake.mjs, shot.mjs)

## 未決事項の対応
- 揺らす選択肢: **間違えて選んだ選択肢のみ**。赤い選択肢だけが動き、正解の緑は静止するので「どれが正解か」が読み取りやすい。
- 設定: クイズ画面の「英語→日本語」ラベル行の右端にスイッチ(📳 揺れ・振動)。**揺れと振動は一つのスイッチ**。デフォルト **オン**。localStorage `vocablevel.feedbackEffects.v1` ('on'/'off') に保存。履歴キーとは別。ラベル行は position:absolute なので高さ不変。
- prefers-reduced-motion: 揺れは `motion-safe:` で無効化(動きを減らす設定の端末では揺れない)。振動は視覚の動きではないためスイッチに従って鳴らす。
- 振動非対応端末(iPhone Safari 等): スイッチは表示し、ラベルを「揺れ」のみに変更。ツールチップに「振動非対応」と表示。navigator.vibrate が無くてもエラーなし(try/catch + 存在確認)。
- 振動パターン: 200-60-200-60-300ms。フィードバック表示(約1.2秒)内に収まる。

## 検証 (headless Chrome / playwright-core, dev server port 5391)
- vibrate を記録用に差替え: 不正解時のみ1回呼ばれ(パターン一致)、正解時は0回。スイッチをオフにすると不正解でも呼ばれず、揺れも `none`。
- レイアウト(375x667 と 1280x800): 揺れの前後と50ms間隔12サンプルで、全選択肢の offsetTop/offsetHeight、問題語の offsetTop、scrollY、scrollHeight が不変。scrollWidth = innerWidth(横スクロールなし)。全選択肢が常にビューポート内。実測の最大横変位は約10px(コンテナ左右余白16px内)。揺れるのはインデックス0(誤選択)のみ。
- 設定保持: オフにして localStorage='off'、リロード後も aria-checked=false、不正解時 animationName は none。
- vibrate なし環境(prototype の vibrate を undefined): ラベル「揺れ」、不正解時 shakeStrong が動作、エラーなし。
- reduced-motion: 不正解でも animationName none(振動は1回呼ばれる)。
- `npm run build` 成功。レベル選択から結果画面まで50問通し完了、Console error なし。
- スクリーンショット: mobile-toggle-on/off.png, mobile-wrong-shaking.png (揺れの途中で赤い選択肢が左に寄っている), mobile-wrong-novibrate.png, results.png
- 開発サーバーとブラウザは終了済み。
