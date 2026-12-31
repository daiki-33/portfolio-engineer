# テスト設計・品質保証

## 目的
UI・3D・サーバーレスの品質を客観的に証明する。動作すること、障害時に安全に振る舞うこと、品質基準を満たすことを、再現可能な自動テストと手動確認で評価する。

## テスト階層
| レベル | 対象 | ツール/実行 |
|---|---|---|
| Static | format/lint/import、型、依存/secret | Biome ci、tsc、Ruff check/format --check、mypy strict、Python/JS依存監査 |
| Unit | Python domain、usecase、Pydantic、状態遷移／Web Zod、i18n、3D graph | pytest + fake ports、Vitest |
| Component | nav/form/loading/error/3D wrapper/controls | Vitest + Testing Library、axe |
| Integration | Gateway handler↔repo↔DynamoDB、Stream adapter、MDX build | pytest + moto / botocore Stubber / DynamoDB Local・隔離AWS、mock SES（MDXはVitest/build） |
| Contract | HTTP shape/status/headers/idempotency、OpenAPI整合 | pytest + Vitest、OpenAPI・HTTP応答・共通fixture検証 |
| E2E | 日英、閲覧→相談、3D/2D、異常、404 | Playwright |
| IaC | OAC、IAM、暗号化、TTL、Stream、throttle、cache、警報 | CDK assertions、cdk-nag、synth/diff |
| 性能 | Core Web Vitals、3D資産、API p95、FPS | Lighthouse CI、Playwright測定、端末実測 |
| Security | origin迂回、CSP/log漏洩/入力、依存 | local/staging安全試験、scan |
| Manual | Safari/iOS、画面読上げ、GPU、運用復旧 | チェックリスト、記録 |

## 実行ルール
- テストは自然な Given/When/Then、ユーザー視点の振る舞いをassert。内部実装に依存するsnapshotを乱用しない。
- Unitはネットワーク不要、clock/UUIDを固定、AWS clientを直接mockする代わりにusecase portをfake。Pythonはpytestのfixture/parametrize、monkeypatch、Protocolによるfake。onetime/retry/raceは実adapter統合でも確認。
- integrationは隔離されたDB（DockerでDynamoDB Local可）で条件付き書込み・並行性を確認。Streams/OAC/TTL/SESの実際の挙動はstagingで検証し、Localでは保証しない。
- fixturesは架空のexample.com、seed、test env ID。productionアカウント・実宛先へのテスト禁止。外部通信を既定で無効化し、許可したisolated envのみ。
- E2Eはrole/label/test idなど安定したlocator。時間待ちは状態待ちに置換、trace・screenshotを失敗時保存（フォームPIIなし）。CIはChromium、定期/公開前にFirefox/WebKit、実iOS/Android。GPU差が大きいので3D画素比較だけで合否を判定しない。
- a11yは自動検査だけでは十分ではない。キーボード全操作、focus、スクリーンリーダ、200%ズーム、動作抑制、色コントラスト確認。
- Coverage初期gate: domain/application/contracts はlines/functions/statements 90%、branches 85%目標、API全体とWebロジックは80%/branches 75%目標。UIのCanvas/生成物を品質指標のためだけに除外しない。除外はgenerated/fixture、理由明示。カバレッジより重要な挙動を優先。
- flaky testは根本修正。無条件skip/過剰retryで合格扱いにしない。限定的な既知flakyはissue・期限・理由、release blockerは解消。

## 主要シナリオ
```mermaid
flowchart LR
  PR[PR changes] --> S[Biome + tsc + Ruff + mypy + content]
  S --> U[Unit / component tests]
  U --> I[API integration / contract]
  I --> B[Web/OpenNext/Python Linux artifact build + CDK synth]
  B --> E[Local E2E / a11y / performance]
  E --> ST[Staging smoke / AWS boundary / device]
  ST --> AP[Release approval]
```

## 実施マトリクス
| トリガー | 必須 |
|---|---|
| local変更 | 対象Unit、check/typecheck、関連統合 |
| PR | 全静的、unit/component、API契約・integration、build、CDK、Chromium E2E、a11y |
| staging deploy | ルート/locale/RSC/cache、origin拒否、API idempotency、Stream→SES simulator、警報、Lighthouse |
| release | staging合格、手動端末/スクリーンリーダ、security、rollback準備、本人情報/Privacy承認 |
| production | 公開ページとDNS/TLSの非破壊smoke。実送信は本人の明示承認。定期監視と予算 |

テスト結果は実行日時、commit SHA、環境、コマンド、pass/fail/skip、失敗理由、測定条件を保存。テスト前のこの文書自体を合格証跡とみなさない。
