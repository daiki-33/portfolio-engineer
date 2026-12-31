# データ設計

## 保存・アクセスパターン
| データ | 保存 | 理由 |
|---|---|---|
| Projects / Profile / Blog / Skills | version管理したMDX/JSON | 頻繁な書込みや管理画面不要、レビュー可能 |
| 3Dアセット | private S3、hash付きURL | CDN配信、キャッシュ |
| 問い合わせ | DynamoDB | 条件付き書き込み、サーバーレス、TTL |
| 監視 | CloudWatch、集約値 (P2) | PIIを入れずアクセス制限 |

## DynamoDB ContactTable
- オンデマンド、PKのみ（String）、テーブル名は環境別。暗号化・PITR（prod提案）・deletion protection・retain。
- アクセスパターン: AP1 idempotency keyによるPut/Get、AP2 通知状態claim/update、AP3 stale状態のGSI Query、AP4 owner-approved data deletion（inquiryIdとの突合は管理手順。公開APIなし）。
- PKに正規化UUIDを用いる: `REQ#<idempotencyKey>`。問い合わせIDは別UUID。キーはログに出さない。PKをユーザー個人情報で構成しない。

| 属性 | 型 | 説明 |
|---|---|---|
| pk | S | REQ#UUID |
| inquiryId | S | 外部に返すランダムUUID |
| fingerprint | S | HMAC SHA256、payload同一性 |
| fingerprintVersion | S | HMAC鍵の版（ローテーション中に照合できるようにする） |
| name,email,company,category,message,locale | S | 必要な入力のみ |
| privacyVersion | S | 同意したプライバシー文面版 |
| createdAt,updatedAt | S | UTC ISO8601 |
| expiresAt | N | epoch seconds TTL、作成から90日（暫定） |
| notificationStatus | S | PENDING/PROCESSING/SENT/FAILED |
| claimToken | S | PROCESSINGの場合のみ |
| leaseUntil | N | epoch seconds |
| attempts | N | claim回数 |
| nextActionAt | S | リカバリ判断用UTC時刻 |
| sesMessageId | S | 送信成功時のみ |
| lastErrorCode | S | 安全な分類のみ |
| statusPk | S | STATUS#PENDING等。SENT時は削除 |
| statusSk | S | nextActionAt#inquiryId。SENT時は削除 |

GSI StatusIndex (statusPk, statusSk, projection KEYS_ONLY)：PENDING/PROCESSING/FAILEDを状態・時刻でQuery。GSIの反映遅延があるため更新/再通知の前に本表から再読込・条件付きclaim。通知成功後index属性を除きスパース化。削除依頼対応時はinquiryIdを提示してもらい、少量の運用向け手順として限定されたScan（projection制限、ページング、監査）でPKを確認。頻度増加時は専用GSIをADRで追加。公開APIにはScan権限を付与しない。

```mermaid
stateDiagram-v2
  [*] --> PENDING: create
  PENDING --> PROCESSING: conditional claim
  PROCESSING --> SENT: SES accepted
  PROCESSING --> PENDING: retryable failure
  PROCESSING --> PROCESSING: lease expired / reclaim
  PROCESSING --> FAILED: terminal failure
  FAILED --> PENDING: approved recovery
  SENT --> [*]: retention expiration / delete
  PENDING --> [*]: retention expiration / delete
  PROCESSING --> [*]: retention expiration / delete
  FAILED --> [*]: retention expiration / delete
```

## 整合性、保持、復旧
- PutItem条件は attribute_not_exists(pk)。競合時ConsistentReadで比較する。TTL削除は即時ではない。expiresAtをアプリで判定し、期限切れレコードの取り扱いを明確にする（同キー再送は409/新キーを案内し、削除後は新規扱い）。
- 通知処理は期限切れを明示チェック。送信前claim、更新はclaimToken一致。PENDINGへ戻すときはtokenを消す。SENTは送信処理を再実施しない。
- fingerprint用鍵はSecrets Manager、サーバー側のみ。旧バージョン照合期間を保持期限と整合させる。鍵ローテーション設計は公開前確認。
- 90日保持は仮仕様。法令/業務上の要否に沿って本人承認。TTL後の物理削除は非同期。バックアップ、メール、キュー、ログの別コピーも個別の保持/削除手順が必要。
- PITR/バックアップは本番のみ、復元は隔離テーブルに実施。復元後は削除済み・期限切れのデータを公開/再通知しない。復旧には承認。
