# リポジトリ・開発環境設計

```text
portfolio/
  CLAUDE.md
  docs/
  apps/
    web/
      src/
        app/[locale]/
          page.tsx
          about/ skills/ projects/ architecture/ contact/ privacy/
        components/
        features/
        lib/server/
        i18n/
      messages/
      public/assets/
    api/
      pyproject.toml
      uv.lock
      .python-version
      package.json       # pnpm/Turboからuvコマンドを呼ぶ薄いbridge
      src/portfolio_api/contact/{domain,application,adapters,transport}/
      src/portfolio_api/shared/
      tests/{unit,integration,contract}/
  packages/
    ui/
    graphics/
    contracts/
    utils/
    typescript-config/
  infrastructure/
    bin/
    lib/stacks/
    lib/constructs/
    test/
  content/
  tests/e2e/
  .github/workflows/
  .vscode/
  biome.json
  turbo.json
  pnpm-workspace.yaml
  pnpm-lock.yaml
  package.json
  .node-version
  .env.example
```

```mermaid
flowchart LR
  W[apps/web] --> UI[packages/ui]
  W --> GR[packages/graphics]
  W --> C[packages/contracts]
  W --> CO[content]
  A[apps/api Python] --> O[OpenAPI contract]
  C --> O
  A --> UT[packages/utils]
  W --> UT
  I[infrastructure] --> AP[API build artifact]
  I --> OP[OpenNext build artifact]
  E[tests/e2e] --> W
```
共有packageはappsへ逆依存しない。contractsはWeb用ZodとOpenAPIから生成したTypeScript型。PythonはOpenAPI契約と共有JSON fixtureで整合性を保ち、TS packageのsourceはimportしない。utilsは純粋関数を優先。Next/CDKは互いのsource importをしない（成果物またはstringの設定のみ）。コンテンツ参照パスとOpenNext buildのworking directoryはモノレポで検証。

## pnpm / Turborepo
- root package.jsonはprivate:true、packageManagerは採用版を厳密固定。enginesと.node-versionも一致。CIはpnpm install --frozen-lockfile。
- workspace定義：apps/*、packages/*、infrastructure。JS/TS内部参照 workspace:*、共通依存 catalog:（互換性確認後の実値を定義）。Reactは単一バージョン。依存は使うpackage自身に宣言する。
- rootのturbo taskは build/typecheck/test/dev。build dependsOn ^build、outputsをpackageごとに正確に指定（Next .next/.open-next、API dist/contact、dist/notificationなど（Python Linux対応成果物））。dev persistent:true/cache:false。機密値を含む出力をremote cacheに送らない。初期はlocal cache。
- 開発用 .env.local/.env.staging等を.gitignore、.env.exampleはキーのみ。NODE_ENVとAPP_ENVを別管理。
- READMEに必要ツール、セットアップ、ローカルmock、テスト、環境切替を記載。

## ルートスクリプト契約（実装時作成）
| script | 期待コマンド/責務 |
|---|---|
| dev | turbo run dev（必要なweb/mock APIのみ） |
| build | turbo run build |
| lint | biome lint . + API uv run --locked ruff check . |
| format | biome format --write . + API uv run --locked ruff format . |
| check | biome ci . + API ruff check / ruff format --check（書込なし） |
| fix | biome check --write . + API ruff check --fix（safe fixes） |
| typecheck | turbo run typecheck（tsc + Python mypy） |
| test | turbo run test（Vitest + pytest、非watch） |
| test:integration | API pytest DB adapter/HTTP結合 |
| test:e2e | Playwright（local/stagingを明示） |
| test:a11y | Playwright axe |
| contract:generate | 固定版のopenapi-typescriptでOpenAPI -> TS型を生成 |
| contract:check | OpenAPI、生成差分、Python Pydantic/Web Zod共通fixture |
| test:content | schema・locale/リンク検査 |
| infra:synth | pnpm --filter @portfolio/infrastructure synth（build artifact/環境設定必須） |
| infra:diff | 同packageのdiff |
| infra:deploy | 同packageのdeploy、承認必須 |
| docs:check | Markdown相対リンク、Mermaid構文、ADR/要求参照（選定ツールを追加） |

各packageのpackage.jsonにスクリプトを定義し、存在しないコマンドを完了条件にしない。doc-only変更ではdocs:check、コード変更は対象＋全CIを実行する。

## 環境変数一覧（候補）
| 変数 | 実行先 | 意味 |
|---|---|---|
| APP_ENV | web/api/infra | local/staging/prod |
| SITE_URL | web server / infra | 公開URL |
| NEXT_PUBLIC_SITE_URL | Webの公開情報のみ | 公開URL（clientで必要な場合） |
| CONTACT_TABLE_NAME | api/worker | 環境別DynamoDB |
| ORIGIN_SECRET_ARN | api | CDN入口検証用Secret参照 |
| FINGERPRINT_SECRET_ARN | api | 冪等性fingerprint鍵、版管理 |
| CONTACT_ALLOWED_ORIGIN | api | httpsの公開サイトorigin |
| PRIVACY_VERSION | api | 承認済み同意文面版 |
| SES_FROM / SES_TO | worker | 認証済み固定送信者/宛先 |
| LOG_LEVEL | server/api/worker | structured logger level |

実値は環境別。ローカルはmockのみで本番のsecret/宛先を読み込まない。AWS標準のregion等はruntime設定を利用。CDK内の接続値はstack参照、GitHub側はOIDC role ARN等の非機密設定と必要最小限の環境変数。公開bundleにsecretや宛先を混ぜない。

## Python依存とモノレポ連携
- apps/api は単独のPythonプロジェクト。pyproject.toml / .python-version / uv.lock をコミットし、.venv / __pycache__ / .pytest_cache / .mypy_cache / .ruff_cache / dist / coverageをignore。
- pnpm workspace内に薄いpackage.jsonを置き、scriptsでuv run --lockedを呼ぶ。JS依存とPython依存は混在させない。Turboは単一の操作入口とタスク依存の管理に使用。
- CIはJSのpnpm install --frozen-lockfileとPythonのuv sync --lockedを両方実行。Python taskのcache keyにPython/uv/toolchain、runtime/architecture、pyproject.toml、uv.lock、source/tests/build scriptsを含める。
- CDK synthはOpenNext outputとPython Linux-compatible artifactの両方を明示依存とする。package.jsonのbuildからLambda向けbuild scriptを呼び出し、ローカルの単体テストにはDocker/AWSを要求しない。
- API詳細は[Pythonビルド設計](../architecture/06-python-build.md)。
