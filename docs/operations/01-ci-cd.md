# CI/CD・リリース設計

## GitHub Actions
```mermaid
flowchart TD
  PR[Pull request / no AWS credentials] --> A[Setup Node + pnpm + Python + uv]
  A --> B[pnpm frozen install + uv sync locked]
  B --> C[Biome / Ruff / types / content / unit / integration]
  C --> D[Build web + OpenNext + Linux Python API packages]
  D --> E[CDK synth / assertions / cdk-nag]
  E --> F[Playwright / axe / Lighthouse]
  F --> G{Merge authorized}
  G --> H[main trusted build artifact + SHA]
  H --> I[staging OIDC role / CDK diff]
  I --> J[staging deploy and smoke]
  J --> K{Production approval}
  K --> L[production OIDC role / CDK diff]
  L --> M[deploy exact checked revision]
  M --> N[smoke / monitoring]
  N -->|failure| R[rollback approved previous revision]
```

| Workflow | Trigger | Permissions / steps |
|---|---|---|
| ci.yml | pull_request, main push | contents:read。install、check、typecheck、test、integration、content、build、E2E、a11y、CDK synth |
| security.yml | PR / periodic | dependency/secret/IaC scan。例外はissue/期限付き |
| deploy-staging.yml | main trusted pushまたはmanual | protected branch、staging environment、id-token:writeはdeploy jobのみ、CDK diff、deploy、smoke |
| deploy-prod.yml | 手動 / release approved | prod environment reviewer、対象SHAを指定、stagingと同revision、CDK diff、明示承認、deploy、smoke |
| docs.yml | docs変更 | 相対リンク/Mermaid/要求・ADRの検証 |

- Node/pnpm/Python/uv/Actionsのversion固定。actionsはSHA pin、Dependabot等で計画更新。cacheはpnpm store/Turboの安全な成果物のみ。CIではpnpm install --frozen-lockfile と apps/api で uv sync --locked。Pythonの品質gateはRuff/mypy/pytest、JS/TSはBiome/tsc/Vitest。
- Python LambdaのLinux互換2成果物とOpenNext artifactが必要なら同jobでbuildまたはSHA照合してdownload。artifact checksumとbuild manifest（commit, Node/pnpm/Next/OpenNext, Python/uv runtime, Linux/architecture, lockfile hashes）を保存。
- staging/prodで環境変数のbuild-time違いが必要なら、同一SHA/pnpm-lock.yaml/uv.lockから環境別に再現build、両環境のartifactを検証。秘密をNEXT_PUBLICにしない。原則は環境などをruntimeで注入。
- OIDC IAM trustのaudはsts.amazonaws.com、subは特定のrepo/environment（例 repo:OWNER/REPO:environment:production）。GitHub environmentsのdeployment branch/tag制限と要レビューを設定。プラン上の機能制限があればprod手動承認手順を別途用意。
- fork PR、pull_request_targetの未信頼コードにAWS権限を与えない。長期キーなし。deployment concurrency groupを環境別に設定、途中CDK deployを自動cancelしない。
- デプロイroleは対象AWS account/region確認、CDK bootstrap権限の境界を検討。prod teardownやDB置換を無断で実行しない。

## リリース・ロールバック
1. 受入項目、互換性、価格試算、SES/Privacy/公開情報承認。
2. deploy前CDK diff。Replace/Delete、DNS、データ保護の変更は明示確認。stagingで同rev合格。
3. S3 hash付き新アセットを先に配置。旧アセットを直近複数rev保持、TTLで計画削除。OpenNext function更新、CloudFrontのcache/header整合、必要な無効化。API contractの互換性を守る。
4. smoke: Home/ja/en/Projects/Architecture、404、TLS、static、API拒否/合成（prodの実メール送信は別承認）。エラー/遅延を監視。
5. 失敗時は自動ロールバックが可能なCloudFormation変更を確認し、既知良好SHA/artifactを使い承認済みCDK deployで復旧。Lambda version/alias採用時は既知versionを再設定。CDN cacheの無効化も検討。
6. DB schema変更はexpand-contract。既存データを壊さず段階的に移行、バックアップ/PITRはlast resort。無断destroy/rollbackでデータを消さない。

公開版をtagして変更履歴、検証ログ、release checklist、rollback手順を残す。
