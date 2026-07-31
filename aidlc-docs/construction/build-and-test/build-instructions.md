# Build Instructions - VocabLevel

## Prerequisites

- Node.js 18+ (`node -v`)
- npm 9+ (`npm -v`)
- AWS Account with Amplify access
- AWS CLI configured (`aws configure`)

## Step 1: Install Dependencies

```bash
cd /Users/ryumomo/Documents/vocablevel
npm install
```

## Step 2: Start Amplify Sandbox (Local Backend)

```bash
npx ampx sandbox
```

This will:
- Deploy Auth (Cognito) locally
- Deploy Data (AppSync + DynamoDB) locally
- Deploy Functions (Lambda) locally
- Generate `amplify_outputs.json` for frontend connection

Wait for "Sandbox started" message before proceeding.

## Step 3: Seed Vocabulary Data

```bash
npm run seed
```

Seeds the Word table with sample vocabulary data (50 words across levels 1-8).

## Step 4: Start Frontend Dev Server

```bash
npm run dev
```

Open http://localhost:5173 in browser.

## Step 5: Production Build

```bash
npm run build
```

Output in `dist/` directory. Deployed automatically via Amplify Hosting on `git push`.

## Step 6: Deploy to AWS

```bash
# Connect to Git repository first, then:
npx ampx pipeline-deploy --branch main
```

Or use Amplify Console to connect the repository for automatic deployments.

---

## Environment Variables (for Google OAuth)

Set in Amplify Console > Environment Variables:
- `GOOGLE_CLIENT_ID` — Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` — Google OAuth client secret

## Troubleshooting

| Issue | Solution |
|---|---|
| `amplify_outputs.json` not found | Run `npx ampx sandbox` first |
| Lambda cold start timeout | Increase timeout in resource.ts |
| DynamoDB access denied | Check authorization rules in data/resource.ts |
| Google OAuth not working | Verify callback URLs match deployment URL |
