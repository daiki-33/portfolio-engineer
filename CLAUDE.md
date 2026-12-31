# Claude Code — プロジェクト指示

## 目的

阿比留大貴（Daiki Abiru）のフリーランスエンジニア向けポートフォリオ。

## 読むもの

- [docs/README.md](docs/README.md) から、作業に関係する文書だけ読む。
- 設計は実装前の方針。書いてあっても実装済みとは限らないので、コードを確認する。実装と食い違ったら文書も直す。

## 固定方針

- Web: Next.js App Router / TypeScript strict / React / pnpm Workspaces / Turborepo / Biome。ESLint・Prettier・npm・yarnは使わない。
- API: Python / uv / Ruff / mypy strict / pytest / Pydantic v2 / boto3。
- インフラ: AWS CDK (TypeScript) + OpenNext AWS、CloudFront、S3、Lambda、API Gateway、DynamoDB、SES。
- 3D: Three.js + React Three Fiber。Futuristic × Creative Technology を主役に、Architectural の余白・階層・可読性で支える。
- ページは Server Component を基本にし、3D/フォーム等のみ Client Component。
- WebとAPIの境界は OpenAPI。互いのソースをimportしない。
- 公開コンテンツは日英対応。実績と自主開発/計画中を区別する。MVP優先。

## 作業規則

1. `git status --short` と既存ファイルを確認し、ユーザーの変更を消さない。
2. 大きな設計変更、追加費用、個人情報、公開に関わる判断は先に相談する。
3. 小さく実装し、必要なテストを足す。
4. 完了時に `pnpm check`、`pnpm typecheck`、`pnpm test`、`pnpm build` のうち定義済みで関係するものを実行する。
5. 変更点、検証結果、残課題を短く報告する。未実行や失敗はそのまま書く。

## 禁止・承認

- 本番の deploy / destroy、DNS変更、請求の発生するリソース作成、秘密情報・問い合わせ実データの読み出し、外部へのメール送信、push/merge はユーザーが明示承認した場合のみ。
- 長期AWSアクセスキー、API鍵、メール本文、個人情報をコミット/ログ/テストfixtureに入れない。
- テストやバリデーションを無効にして通過させない。ロックファイルを手編集しない。
- スコープ外のリファクタリングや依存関係の大規模更新をしない。

## 最初の着手

[ロードマップ](docs/09-roadmap.md) の Phase 0 から始める。
