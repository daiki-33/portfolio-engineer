# 全体アーキテクチャ

## コンテキスト
```mermaid
flowchart LR
  U[閲覧者 / 採用担当] --> WEB[Portfolio]
  DEV[本人 / Claude Code] --> GH[GitHub]
  GH --> CI[GitHub Actions]
  CI --> WEB
  WEB --> M[問い合わせ通知 / 本人]
```

## AWS論理構成
```mermaid
flowchart TD
  B[Browser / HTML + WebGL] --> DNS[Route 53]
  DNS --> CF[CloudFront / ACM TLS]
  CF -->|"/_next/static/*, /assets/*"| S3[(S3 static assets OAC)]
  CF -->|"default GET/HEAD"| NX[OpenNext server Lambda / IAM URL + OAC]
  CF -->|"/api/contact POST"| GW[API Gateway HTTP API / Regional]
  GW --> API[Contact API Lambda / Python]
  API -->|conditional PutItem| DB[(DynamoDB contact table)]
  DB -->|DynamoDB Streams INSERT| W[Notification Lambda / Python]
  W -->|SendEmail| SES[Amazon SES]
  SES --> INBOX[Owner inbox]
  W -->|status update| DB
  W -->|failed event destination| DLQ[SQS failure queue]
  API -.-> CW[CloudWatch]
  NX -.-> CW
  W -.-> CW
  GH[GitHub Actions / OIDC] --> CDK[AWS CDK]
  CDK -.-> CF
  CDK -.-> API
  CDK -.-> W
```
Route 53はDNS名前解決であり、HTTPデータが経由するものではない（図の先頭は名前解決を示す）。実行リージョンはap-northeast-1の提案、CloudFront証明書はus-east-1。アカウント・実リージョンは確認後に決定。

## デプロイ単位
| 単位 | 責務 |
|---|---|
| DNS/certificate stack | Hosted Zone参照、ACM(us-east-1)、レコード。既存ゾーンを無断変更しない |
| Data stack | DynamoDB、TTL、Stream、バックアップ、暗号化、retain |
| API stack | HTTP API、公開ルート、Python Lambda、Secrets、最小権限、throttle |
| Notification stack | Python stream consumer、SES、failure queue、アラーム |
| Frontend stack | OpenNext artifacts、server Lambda、S3、OAC、CloudFront behavior |
| Monitoring stack | CloudWatch Dashboard/Alarm、SNS等の運用通知、Budgets |

依存関係を循環させない。API/CDN用の秘密共有はインフラ設定で参照し、依存環境ごとの分離を行う。各環境のデプロイ先はCDK contextによる明示的指定、アカウントIDとリージョンをallowlist。

## CloudFrontルーティング
| Path | Origin | Method | Cache |
|---|---|---|---|
| /_next/static/* | private S3 | GET/HEAD | ハッシュ付き長期 immutable |
| /assets/* | private S3 | GET/HEAD | ハッシュ付き長期。更新時には新URL |
| /api/contact（完全一致） | HTTP API | POSTをAPIで許可。CloudFrontは必要なmethod set | disabled、body/Content-Type/Idempotency-Key/Originを転送、Cookie不要 |
| /_next/image | MVPでは最適化用Lambdaなし | GET/HEAD | 事前最適化・unoptimized/カスタムローダーで呼ばない |
| default | OpenNext server Lambda URL + OAC | GET/HEAD | MVPはCachingDisabled。RSC/query等を公式推奨のポリシーで転送し検証 |

- Browserは同じサイトoriginの/api/contactのみ呼ぶ。CloudFront behaviorはAPIをNextルートより優先。APIに不要なviewer Hostを転送しない。
- Nextページはビルド時生成を基本にするが、OpenNextが生成するserver bundleをデプロイ。公式手順でassets/server/cache artifactsの実体・handler・ランタイム・環境変数を確認しCDKに接続。静的アセットパスをビルド出力に合わせる。
- ISR・オンデマンド再検証・Server ActionsはMVPでは使わない。将来ISR導入時は公式のS3 cache、再検証SQS/Lambda、タグ用データストア等を追加しADRとテストを更新。
- App RouterのHTML/RSCの混在キャッシュを避ける。初期はdefaultキャッシュ無効、性能測定後に必要なvariation/header/query/cookieを検証して段階的に最適化。
- S3バケットは非公開、S3 REST origin + OAC、version付きアセット。Lambda Function URLはAWS_IAM + OAC + ディストリビューション限定の関数ポリシー。CloudFrontからのアクセスと直接アクセスの拒否を検証。
- 404/エラーに正常ページを返すSPA fallbackを置かない。HTTPステータスを維持。

## 環境
| 環境 | データ/権限 |
|---|---|
| local | Next dev、Pythonローカルmock API、通知sink、AWS資格情報不要 |
| staging | 分離スタック/可能なら別AWSアカウント、テストデータのみ、アクセス制限、SES test/simulator |
| prod | 独立リソース、公開、最小権限、承認デプロイ |
開発環境から本番DynamoDBに接続させない。外部環境に実問い合わせをコピーしない。

## 拡張方針
Labの公開集約メトリクスは別の読み取り専用API、集約テーブルを用い、CloudWatchの生ログを公開しない。ECS Fargate/ALB/VPC/RDSは独立した期間限定デモ、AI/RAGも独立スタック。常時稼働は事前費用承認。必要になる前に導入しない。
