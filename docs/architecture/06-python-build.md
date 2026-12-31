# Python Lambda・パッケージング詳細設計

## 方針
Python 3.13を初期候補、LambdaのAmazon Linux 2023上で実行。API/notificationは独立した関数・IAM role・deploy ZIP。CDK/OpenNextフロントエンドはTypeScriptのまま。採用時点のAWS/runtime/region/CDK、依存ライブラリ対応情報を照合してバージョンとCPU architecture（初期 x86_64）を確定する。

| 役割 | Python技術 |
|---|---|
| HTTP entrypoint | API Gateway HTTP API v2 + native handler |
| Workflow entrypoint | DynamoDB Streams event, partial batch response |
| Validation | Pydantic v2 |
| Cloud adapters | boto3 / botocore（依存をlockして同梱） |
| Package | uv / pyproject.toml / uv.lock |
| Local tests | pytest / pytest-cov / fake adapter / moto / Stubber |
| Lint / format / type | Ruff / mypy strict |
| Future API framework | FastAPI + Mangum（必要時ADRで決定、MVP不要） |

## 成果物
```mermaid
flowchart LR
  P[Python source / pyproject.toml / uv.lock] --> L[Locked dependency export]
  L --> B[Build in matching Linux / CPU / Python]
  B --> A[dist/contact]
  B --> W[dist/notification]
  A --> S[Handler import smoke]
  W --> S
  S --> C[AWS CDK TypeScript Code.fromAsset]
  C --> D[API Lambda / Notification Lambda]
  O[OpenAPI 3.1] --> T[Generated TypeScript types / Zod]
  O --> M[Pydantic DTO + contract tests]
```
- uv sync --lockedで開発環境を再現。uv run --lockedでRuff/mypy/pytestを実行。CIは実装時にuvバージョン固定。
- uv.lockからproduction dependenciesをexportする（開発groupとproject自身は除外し、ハッシュ保持。採用uvのCLIで正確なフラグを確認）。
- Lambda対応のAmazon Linux/CPU/Python環境、または互換wheelを確認した環境でdepsを展開。Pydanticのpydantic-coreなどnative wheelを含むためmacOSで作った.venv/バイナリをそのままZIPに入れない。
- build scriptはクリーンなdist/contact と dist/notificationへ本番依存とsrc/portfolio_apiをルートに配置する。__pycache__、tests、.venv、.env、dev依存、fixture/secretを含めない。初期は共通コード同梱、sizeが問題となれば独立依存/Layerを検討。
- boto3/botocoreとその依存はlockした組合せを同梱して、runtime既定SDKへの暗黙依存を避ける。zip/unzipped sizeとnative importを測定・記録。Docker等の追加依存はPhase 0で準備。
- Lambda互換Linux環境でimport smoke、ダミーeventによるentrypoint契約とPIIなしログをチェック（fake adapter/credential不要）。handler moduleのimportだけでSecrets ManagerやAWSの実通信をしない。
- TypeScript CDKのlambda.Code.fromAssetに各distを渡す。CDKがZIPを作る。明示runtime、architecture、handler名、環境別設定、timeout、IAM role。Code.fromAsset対象はクリーンな検証済みディレクトリ。
- handler: portfolio_api.contact.transport.contact_handler.lambda_handler
- worker: portfolio_api.contact.transport.notification_handler.lambda_handler
- CIではcommit SHA、Python/uv version、Linux/CPU、uv.lock hash、両artifact checksumを記録してリリースに紐付ける。

## 実行順序（apps/api）
```bash
uv sync --locked
uv run --locked ruff check .
uv run --locked ruff format --check .
uv run --locked mypy
uv run --locked pytest
```
実装時にrootのpnpm/Turborepo scriptsからこれらを呼び出す薄いpackage.jsonを作る。Pythonの依存がpnpmへ入ることはなく、ビルドcache入力はpyproject.toml、uv.lock、src、build script、runtime/arch。テスト依存・型stubは開発dependency groupに置く。

## OpenAPI契約のドリフト防止
1. docs/architecture/contact.openapi.yamlをレビューされた契約の正本にする。
2. PythonのPydantic schema/HTTP mappingを契約通りに実装。WebはOpenAPIから生成したTS型とZodを使用。外部入力に対する最終判定はPython。
3. contract fixture（正常、欠落、unknown、Unicode、長さ、null、同意false、content type、body size）を共通JSONで管理。Python pytestとWeb Vitestで対応fixtureを評価。
4. OpenAPI response schemaと実handler responseを契約テストで照合。生成TS型を更新しCIで差分を検出。Pydantic JSON Schemaの変換差やOpenAPI固有の制約はレビューして明示。
5. API破壊変更はADRとmigration。契約はTypeScript/Python間の直接ソース依存なし。

## セキュリティ
native ZIPのsys.path、exported dependencies、IAM role、log出力、env validationを検査する。uv.lock/pyproject.tomlを脆弱性検査。AWS credentialsや本番Secretをbuild/containerへ渡さない。実装・ビルド・AWS実機検証は別フェーズで実施する。
