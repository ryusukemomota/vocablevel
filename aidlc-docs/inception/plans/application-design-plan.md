# Application Design Plan - VocabLevel

## Plan Overview
AWS Amplify Gen2ベースのアプリケーション設計。React + TypeScript フロントエンドと、Amplifyバックエンド（Cognito, AppSync, DynamoDB）のコンポーネント構成を定義する。

---

## Clarifying Questions

### Question 1
フロントエンドのUIフレームワーク/ライブラリは？

A) React + Vite（軽量、高速ビルド）
B) Next.js（SSR/SSG対応、SEO有利）
C) React + Vite + Amplify UI Components（Amplify公式UIコンポーネント活用）
X) Other (please describe after [Answer]: tag below)

[Answer]: C

### Question 2
フロントエンドのスタイリング方法は？

A) Tailwind CSS
B) Amplify UI + カスタムCSS
C) CSS Modules / styled-components
D) おまかせ
X) Other (please describe after [Answer]: tag below)

[Answer]: D

### Question 3
GraphQL APIの設計方針について、Amplify Data（DynamoDB）のスキーマ設計はどちらが好みですか？

A) シンプル設計（テーブル数少なめ、Single Table Design寄り）
B) 正規化設計（テーブル分割、リレーション活用）
C) おまかせ（Amplifyのベストプラクティスに従う）
X) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## Execution Plan

### Step 1: Component Identification
- [x] フロントエンドコンポーネント構成を定義
- [x] Amplifyバックエンドリソース構成を定義
- [x] components.md に出力

### Step 2: Component Methods
- [x] 各コンポーネントのメソッド/関数シグネチャを定義
- [x] GraphQL スキーマ（Query, Mutation, Subscription）を設計
- [x] component-methods.md に出力

### Step 3: Services Design
- [x] サービスレイヤー（ビジネスロジック配置場所）を定義
- [x] Amplify Functions（Lambda）の責務を定義
- [x] services.md に出力

### Step 4: Component Dependencies
- [x] コンポーネント間の依存関係を図示
- [x] データフローを定義
- [x] component-dependency.md に出力

### Step 5: Consolidated Design
- [x] 上記を統合したapplication-design.mdを作成
- [x] 設計の整合性を検証
