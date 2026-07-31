# Integration Test Instructions - VocabLevel

## Integration Test Scope

Integration tests verify that components work together correctly, particularly:
1. Frontend ↔ AppSync API connectivity
2. AppSync → Lambda invocation
3. Lambda → DynamoDB read/write
4. Full quiz flow (start → answer × 50 → complete → results)

## Prerequisites

- Amplify sandbox running (`npx ampx sandbox`)
- Vocabulary data seeded (`npm run seed`)

## Test Scenarios

### IT-01: Full Quiz Flow (Happy Path)
1. Navigate to /
2. Click "テスト開始"
3. Select Level 6
4. Click "テストを始める"
5. Answer 50 questions (alternating correct/incorrect)
6. Verify results page shows:
   - Estimated vocabulary > 0
   - Accuracy between 0 and 1
   - Advice recommendations present

### IT-02: Guest to Authenticated Migration
1. Complete quiz as guest (IT-01)
2. Navigate to /auth
3. Create account
4. Verify previous results appear in /history

### IT-03: Adaptive Difficulty Verification
1. Start quiz at Level 6
2. Answer first 10 correctly
3. Verify subsequent questions are Level 7+
4. Answer next 10 incorrectly
5. Verify questions drop to Level 5-6

### IT-04: History and Persistence
1. Login
2. Complete 3 quizzes
3. Navigate to /history
4. Verify 3 results displayed in order
5. Verify chart shows 3 data points

### IT-05: Badge Award
1. Login
2. Complete first quiz
3. Verify "初テスト" badge is awarded
4. Navigate to /badges
5. Verify badge appears in "獲得済み" section

## Running Integration Tests

### Manual Testing (Recommended for MVP)
Follow scenarios above using the dev server (http://localhost:5173).

### Automated (Future)
```bash
# Cypress or Playwright setup
npx playwright test
```

## Expected API Calls per Quiz Session

| Mutation | Times Called | Expected Response |
|---|---|---|
| startQuizSession | 1 | sessionId + first question |
| submitQuizAnswer | 50 | isCorrect + next question |
| completeQuizSession | 1 | full results |

Total API calls per session: 52
