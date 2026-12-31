# 問い合わせAPI

`POST /api/contact` の1本だけ。入力項目、文字数、レスポンスの形は [OpenAPI](contact.openapi.yaml) を正とする。

## 流れ
1. ブラウザが `Idempotency-Key`(UUID)を付けて送信する。
2. Contact Lambdaが入力を検証し、DynamoDBに `PENDING` で保存して202を返す。
3. DynamoDB StreamsからNotification Lambdaが起動し、SESで本人に通知して `SENT` にする。
4. 通知に失敗したら再試行する。それでも駄目なら `FAILED` かSQSに残し、アラームで気づけるようにする。

保存できた時点で受付成功とする。メールが失敗しても問い合わせは消えない。

## 決めごと
- 同じキーで同じ内容なら、保存は1件だけで同じ受付IDを返す。同じキーで内容が違えば409。
- 保存は条件付き書き込みにして、同時に送られても重複させない。
- 通知は重複することがある。件名に受付IDを入れて見分ける。`SENT` のものは再送しない。
- Streamsは新規追加(INSERT)だけを拾い、状態の更新で通知がループしないようにする。
- メールの宛先と送信元は固定。入力されたアドレスは Reply-To にだけ使い、自動返信はしない。
- 入力はPython側で必ず検証する。Web側の検証は使いやすさのため。

## データ
| 属性 | 内容 |
|---|---|
| pk | `REQ#<Idempotency-Key>` |
| inquiryId | 画面に返すUUID |
| name, email, company, category, message, locale | 入力内容 |
| privacyVersion | 同意したプライバシー文面の版 |
| notificationStatus | PENDING / SENT / FAILED |
| createdAt | UTC |
| expiresAt | TTL。90日を仮置き |

## 画面側のエラー処理
| 状況 | 対応 |
|---|---|
| 400 / 413 | 該当項目を示して直してもらう |
| 409 | 内容を確認し、新しいキーで送り直す |
| 429 / 500 / 503 / 通信断 | 入力を残し、同じキーで再送できるようにする |
| その他 | 一般的なエラー文を出す |

API Gatewayが返すエラーはJSONの形が違うことがあるため、ステータスコードでも判断する。
