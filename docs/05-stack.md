# 技術スタック

| 領域 | 採用 |
|---|---|
| Web | Next.js App Router、React、TypeScript strict |
| UI | Tailwind CSS、shadcn/ui(必要な部品のみ)、Motion |
| 3D | Three.js、React Three Fiber、Drei、GLSL |
| コンテンツ | MDX、next-intl、Zod |
| API | Python 3.14、AWS Lambda、Pydantic v2、boto3 |
| インフラ | AWS CDK(TypeScript)、OpenNext AWS |
| パッケージ管理 | pnpm Workspaces、Turborepo / uv |
| 品質 | Biome、Vitest、MSW、Playwright / Ruff、mypy、pytest |
| CI | GitHub Actions |

バージョンはロックファイルで固定する。更新するときは、特に次の組み合わせを確認する。

- Next.js と OpenNext(monorepoでのビルドを含む)
- React と React Three Fiber / Drei / Three.js
- Python と Lambdaランタイム、Pydanticのネイティブ依存(Linux向けビルド)

## 選んだ理由
| 決定 | 理由 | 見送った案 |
|---|---|---|
| pnpm + Biome(本人指定) | lint、format、importを1つのツールで済ませる | ESLint + Prettier |
| バックエンドはPython(本人指定) | Webと分けて、API側の設計・実装力も示す | TypeScript Lambda。FastAPIはルートが増えたら検討 |
| OpenNext + CDK | AWSの構成を自分で設計しつつ、固定費を抑える | Amplify、ECS |
| 独立したAPI + DynamoDB + SES | 受付と通知を分け、メール障害で問い合わせを失わない | Next.jsのRoute HandlerからSESへ同期送信 |
| MDXをGit管理 | 更新するのは本人だけで、CMSの運用が不要 | CMS、DB |
| ISRを使わない | 更新はデプロイ時だけ。キャッシュ構成を単純に保つ | ISR |

大きな方針を変えたら、この表に理由とともに書き足す。
