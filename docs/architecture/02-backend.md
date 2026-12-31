# バックエンド詳細設計

## 1. 方針
画面配信・Server Components（Next.js）と業務APIを分離。バックエンドはPython AWS Lambda（初期候補 Python 3.13、Amazon Linux 2023）。開発依存はuv、入力検証はPydantic v2、AWS接続はboto3/botocore、型検査はmypy strict。業務ロジックはAWSに依存しないユースケースを中心とする。MVPは単一の問い合わせ機能のため、機能別モジュール＋薄いPorts/Adaptersで十分。MVPはAPI Gateway HTTP API v2イベントとDynamoDB Streamsイベントを直接扱うnative Lambda handlerとし、FastAPI / Mangum・ORM・マイクロサービスは必要になってから追加する。ルート数やAPIの複雑性が増えた段階でFastAPI導入をADRで再検討する。

| 領域 | 実行場所 | 責務 |
|---|---|---|
| Web server | Next.js/OpenNext Lambda | HTML/RSC、ルーティング、MDX、metadata。問い合わせの永続化は禁止 |
| Contact API | API Gateway + Python Lambda | HTTP、origin確認、入力検証、受付、重複排除、結果 |
| Notification worker | DynamoDB Streams -> Python Lambda | 受付後のSES送信、通知状態、失敗処理 |
| Persistence | DynamoDB | 受付内容、idempotency、保持期限、通知状態 |
| Notification port | SES | 固定宛先の受付通知を送信 |
| P1/P2 Lab API | 将来別Lambda | 公開データ/集約値/実験、独立したアクセス制限と予算 |

## 2. ディレクトリ
```text
apps/api/
  pyproject.toml
  uv.lock
  .python-version
  src/portfolio_api/
    contact/
      domain/
        inquiry.py              # dataclass / enum・不変条件
        errors.py
      application/
        accept_inquiry.py        # Use case
        notify_inquiry.py
        ports.py                 # Protocol: Repository, Mailer, Clock
      adapters/
        dynamodb_inquiry_repository.py
        ses_mailer.py
      transport/
        schemas.py               # Pydantic DTO
        contact_handler.py       # Gateway v2 event
        notification_handler.py  # Stream event
        http_response.py
      composition.py             # factory / boto3 client creation
    shared/
      env.py
      logger.py
      errors.py
  tests/{unit,integration,contract}/
packages/contracts/src/
  generated/contact.ts           # OpenAPI由来のTypeScript型
  contact-validation.ts           # Web用Zod schema
docs/architecture/contact.openapi.yaml # 言語共通のAPI契約
```
依存は transport -> application -> domain、adapters -> ports/domain。composition rootだけが具体インスタンスを生成する。domain/applicationはboto3、Lambda event型、Pydantic transport DTOをimportしない。PythonのProtocolで依存境界を表現し、dataclass/enumでdomainモデルを構成。Webはcontractsのみ参照しapiの内部実装/DBへ直接アクセスしない。OpenAPIを契約の正本とし、Python DTOとWeb Zod/生成型が同じfixtureで一致することをCIで検証する。

```mermaid
flowchart LR
  T[Transport handler] --> U[Application use case]
  U --> D[Domain]
  U --> P[Ports]
  A[DynamoDB adapter] --> P
  M[SES adapter] --> P
  CR[Composition root] --> T
  CR --> A
  CR --> M
```

## 3. 問い合わせ受付（FR-05）
```mermaid
sequenceDiagram
  actor V as Visitor
  participant G as CloudFront / API Gateway
  participant H as Contact handler
  participant U as AcceptInquiry
  participant D as DynamoDB
  V->>G: POST /api/contact + Idempotency-Key
  G->>H: request (trusted origin header)
  H->>H: origin, size, content type, schema
  H->>U: valid normalized command
  U->>D: PutItem if key absent
  alt new
    D-->>U: stored with PENDING
    U-->>V: via H, G: 202 + inquiryId
  else same key and fingerprint
    D-->>U: conditional failure; consistent GetItem
    U-->>V: via H, G: 202 + original inquiryId
  else same key, different payload
    U-->>V: via H, G: 409
  else DB failure
    U-->>V: via H, G: 503, retry same key
  end
```
- 保存結果が受付の成功条件。SES成功を待たず202。画面には「受付済み、メール送達を保証しない」と表示。送信成功時のみ入力をクリア。
- JSONをパースする前にbyte上限とContent-Typeを確認。不正、bot/honeypot、origin不一致、未知フィールドを拒否（[API](03-api.md)）。
- Idempotency-KeyはUUIDをクライアントで生成、同一内容で再送時に同じキーを使う。編集して別内容なら新しいキー。DBの同一キー条件付き書込みで並行リクエストにも対応。
- HMAC-SHA256(normalized canonical payload; server secret)を保存・比較。通常のログ/応答に入力本文やfingerprintを含めない。キーやfingerprintは認可トークンではない。
- UUIDのinquiryIdはDB保存時発行し、既存同一リクエストは元IDを返す。外部から取得できるGET /contact/:idは作らない。

## 4. 通知フロー
```mermaid
sequenceDiagram
  participant D as DynamoDB Stream
  participant W as Notification worker
  participant S as SES
  participant Q as Failure queue
  D->>W: INSERT event
  W->>D: conditional claim PENDING/expired PROCESSING
  alt claim成功
    W->>S: SendEmail fixed destination
    alt SES accepted
      S-->>W: messageId
      W->>D: conditional update SENT
    else retryable
      W->>D: PENDING or lease expiration
      W-->>D: batch item failure (retry)
    else terminal
      W->>D: FAILED and alert
    else retries exhausted
      W-->>Q: failure routing via event source mapping
    end
  else SENT / live lease / missing
    W->>W: SENT/missing skip; live lease retry until resolved
  end
```
- StreamはINSERTのみをフィルタ（UPDATEによる通知ループ防止）。処理の部分失敗はイベントソースのpartial batch responseで報告。
- 受信後DBから最新版を取得し、期限切れ/削除済みまたはSENTなら処理しない。条件付きupdateでclaimTokenとleaseUntil（例60秒、worker timeoutより長い）を保持。状態更新時はclaimToken一致条件。
- retryable（throttling、5xx、timeout）は適切なSDK再試行＋event sourceの制限付き再試行。非再試行（設定誤り等）は異常として記録、アラーム、失敗ルート。max retries/age・queue構成は実装時実機確認。恒久エラーが判明しFAILED記録できた場合は処理済みとし、FAILED監視で運用者に通知する。再試行上限で失敗先に送られた場合は記録がPROCESSING/PENDINGのこともある。アラートから元レコードを突合する。
- SES送信とDynamoDB更新は単一トランザクションにできない。送信直後のクラッシュ等ではメール重複可能。「少なくとも一回の処理」、完全なexactly-onceを保証しない。通知件名にinquiryIdを含め、本人が同一問い合わせと識別可能にする。
- Stream保持切れ/通知漏れを検出するため、定期的な小規模状態チェック（PENDING/PROCESSING/FAILEDのGSI）。MVPは運用者が承認した再通知コマンドを用意し、必要に応じEventBridge Scheduler＋recovery Lambdaを追加（ADR）。再実行は元項目の通知状態を確認。
- 失敗先SQSにはイベントソースが提供する最小メタデータを保存。payloadの扱いを実機で確認し、必要以上のPIIを保持させない。キューは暗号化、保持7日案、アクセス制限。元DBのinquiryId/状態から復旧し、存在しないデータを復元しない。

## 5. 送信メール
固定のverify済みFrom/Toを環境設定。問い合わせ者メールは検証済みのReply-Toとしてのみ利用、To/From/subjectへのユーザー入力なし。プレーンテキストを原則。自動返信なし（悪用・返信到達性・費用を抑える）。SES sandbox/送信許可、SPF/DKIM/DMARC、bounce/complaint監視は公開前に確認。

## 6. 実行特性・障害
- API Lambda timeout 8秒目安、worker 20秒目安、メモリは512MBから実測。boto3クライアントはcomposition rootで遅延初期化して実行環境内で再利用。botocore Configでconnect/read timeout・有限retryを設定し、Lambda全体のdeadlineを超えない。API Gatewayとのtimeout整合、deadline内で失敗を返す。
- Gateway throttle（初期2req/s, burst5の目安、stagingの負荷試験で調整）、API/worker予約同時実行を低い値から運用確認。AWSのスロットリングは厳密なコスト上限ではない。
- 一時的なDB/SES障害をユーザー向けの一般エラーに変換。内部message/stackを応答しない。保存後の通知障害は受付を取り消さない。
- ログは機密を含まないrequestId、inquiryId、operation、status、duration、errorCode、retryCount。成功/失敗率・待機状態・通知遅延を集約する。
- ローカルはPython handlerを呼ぶmock HTTP bridge（stdlibまたは開発専用ツール）を用意し、AWS資格情報を使わないfake adapterでWeb E2Eまで通す。pytestでunit/contract、moto・botocore Stubber・隔離DynamoDB Localで統合、SES mock/simulator。実メールを送らない。

## 7. 拡張
Portfolioの読み取り用CMSが必要になるまではMDX。Tech Labのサービスは事前にユースケース、アクセスパターン、データ権利、コスト、認証方針を決議。公開APIを増やすなら /api/v1/lab/... のように契約を独立させる（バージョン導入時ADR）。
