# Claude Code — プロジェクト指示

## 目的
阿比留大貴（Daiki Abiru）のフリーランスエンジニア向けポートフォリオ。設計力・実装力・運用力・3D表現を実物で証明し、案件相談につなげる。本人未確認の職歴、技術経験、成果、顧客名は創作しない。

## 必読
- 最初に [docs/README.md](docs/README.md) と [要求仕様](docs/01-requirements.md) を読む。
- 実装対象に応じて該当する設計・テスト・運用を読む。決定事項は [ADR](docs/adr/README.md) に従う。
- [コーディング規約](docs/development/01-coding-standards.md)、[Claude Code作業手順](docs/development/02-claude-workflow.md)、[テスト設計](docs/quality/01-test-strategy.md) は全タスク共通。
- 設計書が存在するだけで実装済みと判断しない。既存コード、Git差分、実際のコマンド結果を確認する。

## 固定方針
- Next.js App Router / TypeScript strict / React / pnpm Workspaces / Turborepo / Biome 2系（Web・CDK）。ESLint・Prettier・npm・yarnを標準として導入しない。バックエンドは Python（初期候補3.13）、uv、Ruff、mypy strict、pytest、Pydantic v2、boto3。
- AWS CDK (TypeScript) + OpenNext AWS、CloudFront、S3、Lambda。API Gateway + 独立したバックエンド Lambda。DynamoDB、SES。具体的境界は設計書に従う。
- Three.js + React Three Fiber。Futuristic × Creative Technology を主役に、Architectural の余白・階層・可読性・アクセシビリティで支える。
- ページは Server Component を基本にし、3D/フォーム等のみ Client Component。ブラウザと Lambda の依存境界を守る。
- 比較可能な技術バージョンを調査して固定し、pnpm-lock.yaml と apps/api/uv.lock をコミットする。OpenAPI契約を言語境界とし、PythonからTypeScriptソースをimportしない。バージョン未確認の設定/APIを断定しない。
- 公開コンテンツは日英対応。実績と自主開発/計画中を区別する。MVP優先。

## 作業規則
1. `git status --short`、既存ファイルと関連docsを確認。ユーザー変更を消さない。
2. 変更対象・受入条件・テスト・影響範囲を短く作業計画にする。設計の衝突や追加費用・個人情報・公開判断が必要なら先に相談。
3. 最小単位で実装し、該当テストを追加・実行。必要に応じて設計書/ADR/仕様追跡表も同じ差分で更新する。
4. 実装完了時に `pnpm check`、`pnpm typecheck`、`pnpm test`、`pnpm build` を実行（定義済みのもの）。Python変更は apps/api で `uv run --locked ruff check .`、`uv run --locked ruff format --check .`、`uv run --locked mypy`、`uv run --locked pytest`、Lambda向けLinux build/import smokeも実行。UI/API/IaC変更は対象のE2E・契約テスト・CDK synthも実行。未実行・失敗は明記する。
5. 変更一覧、検証コマンドと結果、残課題を報告。未確認の動作を成功と報告しない。

## 禁止・承認
- 本番の deploy / destroy、DNS変更、請求の発生するリソース作成、秘密情報・問い合わせ実データの読み出し、外部へのメール送信、push/merge はユーザーが明示承認した場合のみ。
- 長期AWSアクセスキー、API鍵、メール本文、個人情報をコミット/ログ/テストfixtureに入れない。バリデーションやテストを無効にして通過させない。
- スコープ外のリファクタリング、依存関係の大規模更新、pnpm/uvロックファイルの手編集、無断での設計差し替えをしない。
- 変更に足る根拠がある場合はADRを起案し、仕様と実装を同時に更新する。

## 最初の着手
[実装ロードマップ](docs/07-roadmap.md) の Phase 0 を確認。コードが空なら基盤の最小セットアップと動作検証から開始し、勝手にAWSへデプロイしない。
