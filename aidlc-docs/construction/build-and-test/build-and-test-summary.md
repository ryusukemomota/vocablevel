# Build and Test Summary - VocabLevel

## Quick Start

```bash
# 1. Install
npm install

# 2. Start backend
npx ampx sandbox

# 3. Seed data (in another terminal)
npm run seed

# 4. Start frontend
npm run dev

# 5. Run tests
npm run test:run
```

## Test Strategy

| Layer | Tool | Type | Coverage |
|---|---|---|---|
| Lambda Functions | Vitest | Unit | Business logic (algorithm, estimation, badges) |
| React Components | Vitest + RTL | Unit | UI rendering, user interactions |
| React Hooks | Vitest + RTL | Unit | State management, API calls (mocked) |
| Full Flow | Manual / Playwright | Integration | End-to-end quiz flow |
| API | AppSync Console | Smoke | Mutation/Query execution |

## Key Quality Checkpoints

1. **Build passes**: `npm run build` completes without errors
2. **Unit tests pass**: `npm run test:run` all green
3. **Sandbox deploys**: `npx ampx sandbox` creates all resources
4. **Seed works**: `npm run seed` populates Word table
5. **Quiz completes**: Full 50-question flow works end-to-end
6. **Results display**: Vocabulary estimate and advice render correctly
7. **Auth works**: Login/register flow with Cognito
8. **History persists**: Results visible after re-login

## File Summary

| Document | Purpose |
|---|---|
| build-instructions.md | How to build and deploy |
| unit-test-instructions.md | Unit test coverage and running |
| integration-test-instructions.md | Integration test scenarios |
| this file | Overview and quick start |

## Known Limitations (MVP)

- Lambda handlers have placeholder DynamoDB integration (marked with comments)
- Sample vocabulary data is 50 words (production needs 12,000)
- Google OAuth requires env vars not yet configured
- No automated E2E tests (manual testing for now)
- Badge checking is not yet wired into completeQuizSession flow
