# Portfolio — 設計書インデックス

**ステータス:** v0.2 設計案（バックエンドPythonへ変更）（実装前） / 2026-12-31  
**対象:** Daiki Abiru / freelance engineer portfolio  
**原則:** ユーザー指定（AWS, Next.js, TypeScript（Web/CDK）, Python（API/worker）, 3D, Biome, pnpm、Claude Code、A/C中心+B）を維持。その他は推奨設計。設計と実装に差があれば実態を確認してADRで更新する。

## 読む順序

| 文書 | 役割 |
|---|---|
| [01 要求仕様](01-requirements.md) | 目的、MVP、要求と受入条件 |
| [02 UI/UX設計](02-ui-ux.md) | A/C中心、Bによる品質、全ページ・デザインシステム |
| [03 3D設計](03-graphics.md) | 3Dシーン、技術、性能、フォールバック |
| [04 コンテンツ設計](04-content.md) | 実績、MDX、日英、SEO |
| [05 技術スタック・検証項目](05-stack.md) | 採用技術と互換性確認 |
| [06 非機能要件](06-nonfunctional.md) | SLO、性能、アクセシビリティ、予算 |
| [07 実装ロードマップ](07-roadmap.md) | Claude Codeが段階的に実装する順序 |
| [全体アーキテクチャ](architecture/01-system.md) | AWS構成、CDN、環境分離、依存方向 |
| [バックエンド設計](architecture/02-backend.md) | API、責務、ユースケース、非同期処理、障害 |
| [API仕様](architecture/03-api.md) | REST契約、入力、エラー、再送 |
| [OpenAPI 3.1契約案](architecture/contact.openapi.yaml) | 問い合わせAPIの機械可読仕様 |
| [データ設計](architecture/04-data.md) | DynamoDBモデル、保持、状態、アクセスパターン |
| [Pythonビルド設計](architecture/06-python-build.md) | uv、Linux成果物、CI、OpenAPI連携 |
| [セキュリティ設計](architecture/05-security.md) | 脅威、IAM、秘密、個人情報、対策 |
| [リポジトリ設計](development/00-repository.md) | pnpm workspace + uv、依存方向、設定・スクリプト |
| [コーディング規約](development/01-coding-standards.md) | Biome、TS、React、Ruff、Python、API、AWS、命名 |
| [Claude Code開発手順](development/02-claude-workflow.md) | 計画、レビュー、DoD、プロンプト例 |
| [テスト戦略](quality/01-test-strategy.md) | 単体・結合・E2E・IaC・性能・a11y |
| [テストケース](quality/02-test-cases.md) | 要求ID、ケース、期待結果、優先度 |
| [CI/CD](operations/01-ci-cd.md) | GitHub Actions、OIDC、環境、ロールバック |
| [運用・コスト](operations/02-runbook.md) | 監視、障害対応、費用、予算、復旧 |
| [ADR](adr/README.md) | 技術的な意思決定と代替案 |
| [未決事項](08-open-questions.md) | 実装前・公開前の確認項目 |

## 更新規則
- 仕様変更は関連文書、要求ID、テスト、ADRを一緒に更新する。設計書は実装とは別にGit管理する。
- MermaidはMarkdown内のコードフェンス。GitHubやMermaid対応プレビューで参照できる。
- 本パックは設計のみ。実装コード、デプロイ設定の完成物、AWSリソースを作成したものではない。
- 公開サイトへ掲載する Architecture 図には構成の概要だけを使用し、内部識別子・秘密・個人情報・監視の詳細を掲載しない。

## クイックスタート
リポジトリルートに CLAUDE.md と docs/ を配置し、Claude Codeを起動。最初の指示は次のようにする。

> CLAUDE.md と docs/README.md、roadmap の Phase 0 を読み、既存リポジトリを確認してください。設計の矛盾・互換性の注意点・着手計画を提示し、承認後にローカルで基盤を構築してください。AWSへのデプロイはまだしないでください。
