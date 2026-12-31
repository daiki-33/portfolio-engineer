# 技術選定・互換性検証

| 領域 | 選定 | 理由 |
|---|---|---|
| Web | Next.js App Router / React / TypeScript strict | RSC、静的/動的、SEO、多言語 |
| UI | Tailwind CSS、shadcn/ui（必要な部品のみ）、Motion | tokensとアクセシビリティ、UIUXと演出 |
| Graphics | Three.js / React Three Fiber / Drei / GLSL | React統合、独自表現 |
| Graphics state | React state/ref、必要な場合Zustand | 小さな状態から始める |
| Content | next-intl / MDX / Zod | locale・Git管理・検証 |
| API / worker | Python 3.13候補、AWS Lambda native handler、boto3 / botocore、Pydantic v2 | 軽量サーバーレス、型付き入力検証、テスト容易性 |
| Python dependency | uv / pyproject.toml / uv.lock | 再現可能な依存管理 |
| API contract | OpenAPI 3.1 / openapi-typescript（候補）/ Pydantic | 言語境界を明示、契約ドリフトを検出 |
| Infra | AWS CDK v2 TypeScript + OpenNext AWS | AWS設計を明示、低固定費 |
| Package | pnpm workspace / catalogs / Turborepo | JS/TSの単一lockfileとタスク管理（Pythonは別lockfile） |
| Quality | Biome 2系 / TypeScript / Vitest / Playwright | JS/TS lint/format/import、型、テスト |
| Python quality | Ruff / mypy strict / pytest / pytest-cov / moto / botocore Stubber | Python lint/format/import、型、単体・結合テスト |
| UI test | Storybook / axe-core | component状態、アクセシビリティ（P1までに検討） |
| CI | GitHub Actions / OIDC / Lighthouse CI / cdk-nag | 品質・運用・最小権限 |

## Phase 0の互換性マトリクス
「最新」無条件採用ではなく、採用時点の対応表、実行・ビルド結果を確認して固定。以下をdocs/adr/の更新に記録する。
| 対象 | 確認 |
|---|---|
| Node.js | Next/pnpm/CDK/依存のengine、OpenNext Lambdaランタイム（EOLでないLTS） |
| Python | 3.13を初期候補、AWS Lambda runtime / CDK定数 / Amazon Linux 2023 / wheelsの対応、x86_64初期候補 |
| uv / Python tools | lock/sync/export、Ruff/mypy/pytest/Pydantic/boto3の互換性、Linux packaging |
| pnpm | packageManagerに厳密バージョン、Corepackまたは公式setup、lockfile |
| Next/React | 同一React/ReactDOM、App Router build、RSC、next-intl、MDX |
| OpenNext | Next pinned版、monorepo build output、サーバーentrypoint、RSC/HTTP/cache動作 |
| R3F/Drei/Three | peer dependency、React major、GLSL/WebGL、production bundle |
| Biome | 2系構成schema、next plugin/rulesの対応範囲、CSS/MDX対象、ignore |
| AWS CDK | CLI/lib/runtime互換、bootstrap、OAC/HTTP API/Stream部分失敗対応 |
| Dev tools | Turborepo、Vitest（Web/CDK）、Playwright、Storybook、Tailwind互換 |

## 公式参考資料
設計時にOpenNext構成、Next server/client境界、Claude Codeのプロジェクト指示、OIDC/CloudFrontの公式説明を参照。以下は実装時に採用版と照合する。
- Next.js: https://nextjs.org/docs/app/getting-started/server-and-client-components
- OpenNext AWS: https://opennext.js.org/aws/inner_workings/architecture / https://opennext.js.org/aws/inner_workings/caching
- AWS CloudFront origins: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/DownloadDistS3AndCustomOrigins.html
- AWS Lambda Functions URL OAC: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-lambda.html
- AWS CDK: https://docs.aws.amazon.com/cdk/v2/guide/home.html
- Biome: https://biomejs.dev/reference/configuration/ / https://biomejs.dev/reference/cli/
- pnpm: https://pnpm.io/workspaces / https://pnpm.io/catalogs
- Claude Code: https://code.claude.com/docs/en/how-claude-code-works
- GitHub OIDC: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws
- WCAG: https://www.w3.org/TR/WCAG22/
- R3F: https://r3f.docs.pmnd.rs/

- Lambda Python: https://docs.aws.amazon.com/lambda/latest/dg/lambda-python.html
- Lambda Python packaging: https://docs.aws.amazon.com/lambda/latest/dg/python-package.html
- uv: https://docs.astral.sh/uv/concepts/projects/sync/
- Ruff: https://docs.astral.sh/ruff/
- Pydantic: https://docs.pydantic.dev/
- pytest: https://docs.pytest.org/

本設計では正確なバージョンのインストール・ビルド・AWS実機検証は未実施。Phase 0の合格後にversionを固定する。
