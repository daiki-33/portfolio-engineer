# コーディング規約（Claude Code共通）

## 設計原則
- 読みやすさ、明示性、KISS、YAGNI。重複は実害が出る前提で適切に共通化し、使わない抽象層を作らない。
- 小さな関数/ファイル、明確な責務。状態と副作用を分離。設計上の重要判断はADR。
- Web/CDKはTypeScript strict（noUncheckedIndexedAccess、exactOptionalPropertyTypesは初期互換性を検証して有効化）、unknown→narrow、安易なany/as/非null assertion/ts-ignore禁止。型の例外には理由と局所的な抑制。
- WebのDTO事前検証はZod、Python APIの最終検証はPydantic v2。OpenAPIを契約の正本とし、型生成と共通fixtureでドリフト検出する。入力値を信用しない。
- エラーは想定済みコードを定義。try/catchは境界で扱う。例外を握り潰さない。Promiseの未処理を避ける。
- 日時は内部UTC、表示はlocale。UUID、時刻、乱数はテスト注入可能にする。

## 命名
| 対象 | 規則 |
|---|---|
| TS file/folder | kebab-case、フレームワーク慣例（page.tsx, layout.tsx）優先 |
| component/type/interface/class | PascalCase |
| variable/function/prop | camelCase |
| 定数 | UPPER_SNAKE_CASE（設定・不変値） |
| state boolean | is/has/can/should |
| hook | useX |
| tests | *.test.ts(x)、*.spec.ts（E2E）、Python test_*.py |
| env | UPPER_SNAKE_CASE、公開はNEXT_PUBLIC_のみ |
| AWS logical ID | stable PascalCase、環境は命名に明示 |

TypeScriptはnamed exportsを基本、Next規約のdefault exportは例外。importはBiomeで整理。barrelを濫用しない。循環参照を禁止。コメントは「なぜ」、外部契約や複雑な制約を残す。

## Biome（JavaScript / TypeScript / 対応する設定ファイル）
ESLint/Prettierは導入しない。rootに biome.json。次はBiome 2系設定案であり、採用版のschemaと `pnpm exec biome ci .` で検証する。
```json
{
  "vcs": {"enabled": true, "clientKind": "git", "useIgnoreFile": true},
  "files": {
    "includes": [
      "**", "!**/.next", "!**/.open-next", "!**/dist", "!**/cdk.out",
      "!**/coverage", "!**/.turbo", "!**/playwright-report", "!**/test-results",
      "!**/node_modules"
    ]
  },
  "formatter": {"enabled": true, "indentStyle": "space", "indentWidth": 2, "lineWidth": 100},
  "linter": {"enabled": true, "rules": {"recommended": true}},
  "javascript": {
    "formatter": {"quoteStyle": "double", "semicolons": "always", "trailingCommas": "all"}
  },
  "assist": {"enabled": true, "actions": {"source": {"organizeImports": "on"}}}
}
```
- BiomeでLint/format/importを統一し、tscで型検査。Next専用ルールの未対応はbuild、レビュー、E2Eで補完。Tailwind CSSの構文整合性は実機確認、生成ファイルは除外する。MDX/Mermaidは専用構文検証。
- Biome ignoreやlint抑制は理由を明記し、全体設定を弱めない。unsafe fixは差分を個別確認。CIは自動修正しない。
- VS CodeはBiome公式extension、formatOnSave、作業範囲の設定を推奨。チーム設定で他ファイルのformatterを壊さない。

## React / Next
- Server Componentsデフォルト。hook、event、Canvas、フォームだけClientにする。server-only moduleのclient importを禁止。env、AWS SDK等の漏洩テスト。
- Componentは表示と操作の責務を分離。server data fetchを不必要にuseEffectしない。hydrationに依存した秘密や未確認dataを出さない。
- UI stateはlocal優先。共有stateが必要な場合にContext/Zustand。派生stateを重複保存しない。安易なmemo化をしない。
- HTML semantic、label/aria、keyboard、focus。Link/buttonの役割を区別。動きの抑制設定に対応。
- locale文字列は辞書に集約。画像はサイズ/alt/ライセンスを管理。グローバルCSSはtoken/基礎に限定。
- 3DはGPUリソースcleanup、useFrameでref更新、画面非表示時停止、fallback必須。

## API / AWS
- Lambda handlerは検証、use case呼出、response mappingのみ。applicationはportに依存、domainは純粋。
- structured loggingは相関IDとエラーコード、本文・メール・秘密は含めない。環境変数は型付きで初期化し、未設定は起動失敗。
- boto3/botocore clientは再利用。timeout/retryを設定、idempotency必須。SDK直接呼出しはadaptersだけ。
- CDK constructは小さく責務別。IAM resource制限、暗号化、tag、log retention、deletion policy、budgetをレビュー。論理ID変更による置換を警戒。
- 生成物/pnpm-lock.yaml/uv.lockを手編集しない。secret、実データ、アカウントIDの不要な埋込禁止。

## Pythonバックエンド規約
- Python 3.13を初期候補。Lambda runtime/ローカル/CIのPythonバージョンを一致させる。pyproject.tomlのrequires-pythonと.python-version、uv.lockを管理する。依存の追加/削除はuvを使用する。
- RuffをPython標準lint/format/import整理に採用。Black/Flake8/isortを重複導入しない。mypy strictを必須（型がないSDK境界はTypedDict/Protocol、boto3-stubs等で補完し、抑制は局所的に理由を記載）。
- PEP 8を基準に、module/function/variableはsnake_case、class/typeはPascalCase、constantはUPPER_SNAKE_CASE。例外・外部契約・複雑な処理はdocstringで意図を記す。4スペースindent、double quotes、line length 100。
- public functionの入出力は完全な型注釈。Anyの使用は外部境界に限定し速やかに型変換。Noneは明示、mutable defaultは禁止。datetimeはtimezone-aware UTC、UUID、Decimalの変換はadapterで明示。
- Entityはdataclass(frozen=True)等で不変条件を守り、applicationはProtocolでrepo/mailer/clockに依存。PydanticモデルはHTTP transport DTOと設定境界。model_validateで入力検証し、extra="forbid"、strictを基本として必要な正規化を先に明示。
- Gateway v2のbodyがisBase64Encodedの場合は厳密にdecodeしてUTF-8 byte上限・Content-Typeを検証。JSON parse失敗・ValidationErrorは安全なerror codeへ変換し、例外の入力値やPIIをログ/responseに出さない。
- boto3のClientErrorはerror codeから再試行/恒久エラーを分類。SDKをdomainに持込まない。ネットワークtimeoutとretryはLambda残り時間に収まるように設定。
- pytestのfixture/parametrizeとfake portsを使用。テストは外部通信なし、実AWSオペレーションは隔離stagingのみ。
- Linux向けLambdaパッケージは[Pythonビルド設計](../architecture/06-python-build.md)に従う。

pyproject.toml 設定案（採用版のschema・実行結果で検証）:

```toml
[tool.ruff]
target-version = "py313"
line-length = 100
extend-exclude = [".venv", "dist", "build"]

[tool.ruff.lint]
select = ["E4", "E7", "E9", "F", "I", "UP", "B", "SIM"]

[tool.ruff.format]
quote-style = "double"
indent-style = "space"

[tool.mypy]
python_version = "3.13"
strict = true
files = ["src", "tests"]
warn_unused_configs = true

[tool.pytest.ini_options]
testpaths = ["tests"]
addopts = "-ra"
```
