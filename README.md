# VocabLevel - 英語語彙力測定テスト

適応型テストで英語の語彙力を測定し、推定語彙数と学習アドバイスを提供するWebアプリケーション。

## Tech Stack

- **Frontend**: React + Vite + TypeScript + Tailwind CSS + Amplify UI
- **Backend**: AWS Amplify Gen2 (AppSync + DynamoDB + Lambda + Cognito)

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+
- AWS Account + Amplify CLI configured

### Setup

```bash
# Install dependencies
npm install

# Start Amplify sandbox (local backend)
npx ampx sandbox

# Start frontend dev server
npm run dev
```

### Seed Vocabulary Data

```bash
# After sandbox is running
npm run seed
```

## Project Structure

```
vocablevel/
├── amplify/          # Amplify Gen2 backend definition
│   ├── auth/         # Cognito auth config
│   ├── data/         # AppSync + DynamoDB schema
│   ├── functions/    # Lambda functions
│   └── backend.ts    # Backend entry point
├── src/              # React frontend
│   ├── components/   # UI components
│   ├── hooks/        # Custom React hooks
│   ├── pages/        # Page components
│   └── main.tsx      # Entry point
├── data/             # Vocabulary data files
└── scripts/          # Utility scripts
```

## Features (Unit 1: Quiz Core)

- 自己申告レベルからの適応型テスト開始
- 英→日 / 日→英 のランダム混合出題
- 正解/不正解に応じた難易度自動調整
- 50問固定のテスト
- 推定語彙数の算出と信頼度スコア
- レベル別の学習アドバイス
