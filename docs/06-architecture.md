# AWS構成

```mermaid
flowchart TD
  B[Browser] --> CF[CloudFront]
  CF -->|静的アセット| S3[(S3)]
  CF -->|ページ| NX[OpenNext Lambda]
  CF -->|POST /api/contact| GW[API Gateway HTTP API]
  GW --> API[Contact Lambda / Python]
  API --> DB[(DynamoDB)]
  DB -->|Streams| W[Notification Lambda / Python]
  W --> SES[SES]
  SES --> ME[本人のメール]
  W -.->|処理失敗| Q[SQS]
```

リージョンは東京を想定し、CloudFront用の証明書だけ us-east-1 に置く。

## ルーティング
| Path | 送り先 | キャッシュ |
|---|---|---|
| /_next/static/*、/assets/* | S3 | 長期(ハッシュ付きURL) |
| /api/contact | API Gateway | なし |
| その他 | OpenNext Lambda | 最初はなし。遅ければ見直す |

画像は事前に最適化し、画像最適化用のLambdaは置かない。

## 環境
- local: AWSなしで動く。APIはMSWがブラウザ内で受け、メールは送らない。
- prod: 公開環境。
- staging: AWS上で事前に試したくなったら、同じCDKから別スタックとして作る。

## セキュリティ
- S3とOpenNextのLambda URLは非公開にし、CloudFrontからだけ読めるようにする(OAC)。
- APIにはスロットリング、本文サイズの上限、honeypotを入れる。CloudFrontが付ける専用ヘッダを検証し、直接の呼び出しを拒否する。足りなければCAPTCHAやWAFを足す。
- IAMは関数ごとに必要な権限だけ。秘密情報はAWS側で管理し、コードやログに出さない。
- 名前、メールアドレス、本文をログに残さない。
- HTTPSと基本的なセキュリティヘッダを設定する。CSPは3Dの動作を確認しながら入れる。

## 監視と費用
- LambdaとAPIのエラー、通知失敗のキュー、AWS Budgetsにアラームを付ける。
- 予算の目安は月3,000円。アラートは通知であり、課金は止まらない。公開前に試算する。
- NAT Gateway、ALB、RDSなど固定費がかかるものは置かない。
- 不具合が出たら、直前の正常なコミットを再デプロイして戻す。
