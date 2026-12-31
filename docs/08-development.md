# 開発

## リポジトリ構成
```text
apps/
  web/                 # Next.js
  api/                 # Python(pyproject.toml、uv.lock)
    src/portfolio_api/contact/
    tests/
packages/
  graphics/            # 3Dシーン
  contracts/           # OpenAPIから生成した型、Zod
infrastructure/        # CDK
content/               # MDX / JSON
tests/e2e/             # Playwright
```

共有パッケージは必要になってから増やす。packagesからappsは参照しない。WebとAPIはOpenAPIだけでつなぎ、互いのソースをimportしない。

## コーディング
- formatとlintは Biome(TS)と Ruff(Python)に任せる。設定は推奨ルールから始める。
- TypeScriptはstrict、Pythonはmypy strictでチェックする。`any` や抑制コメントは理由があるときだけ使う。
- ページはServer Componentを基本にし、フォームと3DだけClient Componentにする。
- Lambdaのhandlerは入力と出力の変換に絞り、処理本体とAWS呼び出しを分けてテストしやすくする。
- 単純に書く。抽象化は2回目以降に必要になってから。

## コマンド(Phase 0で用意)
| コマンド | 内容 |
|---|---|
| pnpm dev | Webとモックの起動 |
| pnpm check | Biome、Ruff |
| pnpm typecheck | tsc、mypy |
| pnpm test | Vitest、pytest |
| pnpm test:e2e | Playwright |
| pnpm build | Web、Lambdaのビルド |

PythonのLambdaはネイティブ依存を含むため、Linux向けにビルドする。macOSの `.venv` をそのまま使わない。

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
