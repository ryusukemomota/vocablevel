# Unit Test Instructions - VocabLevel

## Test Framework
- **Frontend**: Vitest + React Testing Library + jsdom
- **Backend**: Vitest (Lambda handlers are TypeScript)

## Running Tests

```bash
# Run all tests once
npm run test:run

# Run tests in watch mode (development)
npm run test
```

## Test Coverage Areas

### Backend Lambda Functions

#### adaptive-engine
- `getStep()` returns correct step values for each phase
- `clampLevel()` keeps level within [1, 12]
- `selectQuestionType()` prevents >4 consecutive same type
- `selectTargetLevel()` returns valid level (1-12)
- `generateChoices()` returns 5 unique choices including correct answer

#### estimate-vocabulary
- `calculateLevelBreakdown()` correctly groups answers by level
- `estimateVocabularyCount()` applies 60% pass threshold correctly
- `calculateConfidence()` returns value in [0, 1]
- `generateAdvice()` returns appropriate recommendations per level
- Edge case: 0 answers returns 0 vocabulary

#### check-badges
- Badge conditions evaluate correctly for each badge type
- Previously earned badges are not re-awarded
- Multiple badges can be earned simultaneously

### Frontend Hooks

#### useQuiz
- `startQuiz()` calls startQuizSession mutation with correct level
- `submitAnswer()` updates progress and shows feedback
- Quiz completes after 50 questions
- Feedback auto-dismisses after 1.2s

#### useAuth
- Detects authenticated vs guest user
- `migrateGuestResults()` updates session records
- Hub listener responds to auth events

#### useResults
- `fetchHistory()` returns results sorted by date descending
- `progressData` formats dates for chart display

### Frontend Components

#### QuizPage
- Renders question word based on questionType
- Disables choices during feedback
- Shows progress bar with correct percentage
- Navigates to results on completion

#### ResultsPage
- Displays estimated vocabulary with formatting
- Shows confidence warning when < 50%
- Renders advice recommendations
- Retry button navigates to /assess

#### SelfAssessmentPage
- Renders 12 level options
- Start button disabled without selection
- Calls startQuiz with selected level

## Test File Locations

```
amplify/functions/adaptive-engine/handler.test.ts
amplify/functions/estimate-vocabulary/handler.test.ts
amplify/functions/check-badges/handler.test.ts
src/hooks/useQuiz.test.ts
src/hooks/useAuth.test.ts
src/pages/QuizPage.test.tsx
src/pages/ResultsPage.test.tsx
src/pages/SelfAssessmentPage.test.tsx
```

## Vitest Configuration

Add to `vite.config.ts`:
```typescript
/// <reference types="vitest" />
export default defineConfig({
  // ... existing config
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test-setup.ts',
  },
});
```

Create `src/test-setup.ts`:
```typescript
import '@testing-library/jest-dom';
```
