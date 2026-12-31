# 開発

## リポジトリ構成
```text
frontend/              # Next.js / TypeScript
  src/
    app/               # ページ
    features/          # 機能単位(home、projects、contactなど)
    components/        # 共通UI
    graphics/          # 3Dシーン
    mocks/             # MSW(開発とテスト用)
    lib/               # MDX読込、OpenAPIから生成した型とZod
  content/             # MDX / JSON
  messages/            # 日英のUI文言
  e2e/                 # Playwright
backend/               # Python / Lambda(pyproject.toml、uv.lock)
  src/portfolio_api/contact/
  tests/
infrastructure/        # AWS CDK
docs/                  # 設計書、OpenAPI
```

共有コードが必要になったら `packages/` を足す。frontendとbackendはOpenAPIだけでつなぎ、互いのソースをimportしない。

## コーディング
- formatとlintは Biome(TS)と Ruff(Python)に任せる。設定は推奨ルールから始める。
- TypeScriptはstrict、Pythonはmypy strictでチェックする。`any` や抑制コメントは理由があるときだけ使う。
- ページはServer Componentを基本にし、フォームと3DだけClient Componentにする。
- Lambdaのhandlerは入力と出力の変換に絞り、処理本体とAWS呼び出しを分けてテストしやすくする。
- 単純に書く。抽象化は2回目以降に必要になってから。

## コマンド(Phase 0で用意)
| コマンド | 内容 |
|---|---|
| pnpm dev | Webの起動(APIはMSWが応答) |
| pnpm check | Biome、Ruff |
| pnpm typecheck | tsc、mypy |
| pnpm test | Vitest、pytest |
| pnpm test:e2e | Playwright(Phase 1で用意) |
| pnpm build | Web、Lambdaのビルド |

PythonのLambdaはネイティブ依存を含むため、Linux向けにビルドする。macOSの `.venv` をそのまま使わない。

## APIモック
`pnpm dev` では、MSWが `POST /api/contact` に OpenAPI どおりの応答を返す。メールアドレスを `mock-503@example.com` のようにすると、そのステータスのエラーを試せる。本番ビルドには含めない。入力検証は再現しないので、Python側の動作はpytestで確認する。

## テスト
壊れると困るところに絞る。カバレッジの数値目標は置かない。

- API: 正常、入力エラー、同じキーの再送、内容違い、保存失敗、通知失敗
- コンテンツ: frontmatterの検証、日英の欠け、draftが公開されないこと
- E2E: 主要ページの表示、言語切替、問い合わせ送信、WebGLなしでの表示
- 公開前に手動: 実機のスマートフォン、キーボード操作、reduced motion

## CIとデプロイ
- PRで check、typecheck、test、build、E2E を実行する。
- デプロイは手動で開始する。AWSへの認証はOIDCを使い、長期アクセスキーは作らない。
- デプロイ前に `cdk diff` を見て、データの削除や置換がないか確認する。
