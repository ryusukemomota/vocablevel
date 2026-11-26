# VocabLevel local mode report

## Changed files
- `src/context/QuizContext.tsx`: Amplify removed. Words come from `src/lib/words.ts`; session id is `crypto.randomUUID()`; result saved via `saveResult`. Algorithm (50 questions, steps 1.0/0.5/0.25, levels 1-12, 60% rule, EN/JP mix, 5 choices) unchanged. Additions: distractors never equal the correct answer text.
- `src/lib/words.ts` (new): lazy `import()` of `data/vocabulary/words.json`, de-duplicated by lowercase spelling, grouped by level.
- `src/lib/localHistory.ts` (new): localStorage history.
- `src/pages/HistoryPage.tsx`, `src/pages/ResultsPage.tsx` (`/results/:sessionId` reads saved result), `src/components/common/Header.tsx`, `src/App.tsx`, `src/main.tsx`.
- `tsconfig.json`, `vite.config.ts`, `package.json` (build script): `npm run build` was already failing before this change (`tsc -b` with a non-composite tsconfig.node.json reference; `path`/`__dirname` without @types/node). Now `tsc --noEmit && vite build`, no project reference, `new URL(...)` for the alias.
- Moved to `legacy-amplify/` (git mv): useAuth, useQuiz, useResults, useBadges, AuthPage, BadgesPage, original QuizContext copy (with README).
- Untouched: `amplify/`, `aidlc-docs/`, `package.json` dependencies. Pre-existing uncommitted edit to `amplify/data/resource.ts` is not in my commit.

## 未決事項
- History: saved to localStorage (`vocablevel.history.v1`, newest 50). Needs no backend, keeps /history useful. Cleared if browser storage is cleared; not shared across devices.
- Routes/Header: `/auth` and `/badges` redirect to `/` (no Amplify import, nothing breaks). Header shows logo + 履歴 link, always, no login/logout buttons. `/history` and `/results/:id` work from localStorage. Badges had no local data source, so deferred with auth.
- Words: `words.json` is dynamically imported, so it is its own chunk (945 kB, 166 kB gzip) fetched only when the quiz starts; main bundle is 182 kB (60 kB gzip). No network at runtime (served from the same dev server/bundle). Words are de-duplicated by spelling so the same word cannot appear twice.
- Amplify: `aws-amplify`, `@aws-amplify/*` packages and `amplify/` stay in package.json for the later return; no code in `src/` imports them. Removed code is under `legacy-amplify/`.

## Verification
1. `npm run build`: passes, no type errors (only the chunk-size warning for the words chunk).
2. With `amplify_outputs.json` moved away, `vite` dev server + headless Chrome (playwright-core, script in /tmp): `/assess` → level 6 → 50 answers → results showed 推定語彙数 2,000語, 正答率 20% (random clicks), and アドバイス text. `/history` listed it and clicking opened `/results/<id>`. `/auth` and `/badges` redirected to `/`.
3. 50 questions, 50 unique prompts. Console errors and page errors: none (empty list). Network/AWS requests: none needed.
4. This report.
