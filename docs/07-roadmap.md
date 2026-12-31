# Claude Code実装ロードマップ

設計段階の順序。日数は確約しない。個々のフェーズをPR/Git単位に分ける。

| Phase | 成果物 | Exit criteria |
|---|---|---|
| 0 基盤 | 既存確認、version matrix、pnpm workspace/lock、Turbo、Biome、tsconfig、Python/uv/uv.lock、Ruff/mypy/pytest、最小Next/Python API/CDK、local mock、README/CI draft | install/check/type/test/buildが再現、互換性記録、AWS deployなし |
| 1 Web MVP | Home、About、Skills、Projects、Privacy、i18n、MDX、tokens、nav、SEO | FR-01/02/03/06/07、responsive/a11y、未承認コンテンツ不可 |
| 2 Backend | OpenAPI契約・TS型生成・Pydantic、Contact UI/Python API、domain/usecase/adapters、DynamoDB model、Stream worker、SES mock、OpenAPI契約照合 | FR-05、正常/異常/idempotency/競合/復旧の自動テスト |
| 3 3D | Hero / Architecture graph、R3F、2D/HTML、最適化 | FR-04/08、GPU/低負荷/reduced motion、性能予算 |
| 4 Infrastructure | OpenNext build、CDK stack、private origins、Gateway/DB/SES、CI/CD、monitoring | synth/diff、owner-approved staging deploy、security・staging smoke |
| 5 Release | 実績事実確認、UIUX確認、Privacy、SES production、予算、障害/rollback演習 | 全P0/重要NFR合格、本人承認、prod deploy |
| 6 Lab/Blog | 1件ずつ成果、実測、技術解説 | P1要件、既存性能/予算を破らない |
| 7 拡張 | RAG、集約監視、ECS実証など | 個別要件/ADR/費用承認、分離stack |

```mermaid
flowchart LR
  A[0 Foundation] --> B[1 Web]
  A --> C[2 Backend]
  B --> D[3 Graphics]
  C --> E[4 AWS staging]
  D --> E
  E --> F[5 Release]
  F --> G[6 Lab / Blog]
  G --> H[7 Optional]
```

## Phase 0タスク
- [ ] 既存repo確認、CLAUDE.mdとdoc indexを読む、AGENTS等との競合確認。
- [ ] Node/pnpm/Next/React/R3F/OpenNext/CDK/BiomeおよびPython/uv/Pydantic/boto3/Ruff/mypy/pytestの対応情報を検証。
- [ ] workspace・package names・catalogs・scripts・pnpm-lock.yaml・tsconfig、apps/apiのpyproject.toml/uv.lockを作成。
- [ ] local web + contact mock +最小unit/E2Eを成功させる。
- [ ] Biome設定とNext/Tailwind/MDX対象範囲を確認。
- [ ] Python API最小handler / Linux互換パッケージ build・import smoke / CDK synth spike。AWSアカウントなしのローカル検証可能な範囲を確定。
- [ ] 初期セットアップ手順、CI、ADR、実測コマンド結果を記録。
- [ ] 残りフェーズのタスクをissue化（リポジトリ操作は承認された範囲で）。

## スパイク
OpenNextのmonorepo packaging、CloudFront OAC、RSC/header/caching、WebGL fallback、DynamoDB stream部分バッチ/失敗先を先行で検証。実機が必要なものはPhase 4で承認を取り、未検証のまま完了にしない。
