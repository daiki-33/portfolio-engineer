# API仕様 — Contact v1

## エンドポイント
| Method | Path | 認証 | 用途 |
|---|---|---|---|
| POST | /api/contact | 公開、originガード/レート制限/ボット対策あり | 問い合わせ受付 |
| その他 | /api/contact または未定義API | 不可 | 404/405（Gateway設定の実挙動に合わせ、APIの成功応答にしない） |

ブラウザはsame-origin fetch。CORSは原則不要。API Gatewayデフォルトエンドポイントへの直アクセスは防御（[security](05-security.md)）。Bearer tokenやアカウント不要。キャッシュ無効（Cache-Control: no-store）。

## リクエスト
```http
POST /api/contact HTTP/1.1
Content-Type: application/json
Idempotency-Key: 8f745098-9de4-4e05-a41c-32d0b559d321
```
```json
{
  "name": "Example User",
  "email": "user@example.com",
  "company": "Example",
  "category": "development",
  "message": "I would like to discuss a project.",
  "locale": "en",
  "privacyAccepted": true,
  "website": ""
}
```

| field | constraints |
|---|---|
| name | 必須、trim、1〜100文字 |
| email | 必須、trim、有効形式、最大254文字、制御文字禁止 |
| company | 任意（未入力は省略可）、trim、最大120文字 |
| category | development / consulting / creative / other |
| message | 必須、trim、20〜2000文字、改行可、NUL等制御文字を拒否 |
| locale | ja / en |
| privacyAccepted | trueのみ。有効なprivacy文面versionはサーバー側記録 |
| website | honeypot、任意/空文字のみ（補助対策、単独では不可） |
| Idempotency-Key | 必須、UUID v4（大文字小文字正規化） |

全bodyはUTF-8で16KiB以下、JSON objectのみ、unknown keys拒否。OpenAPI 3.1を言語共通の正本とする。Python側はPydantic v2（strict=True、extra=forbid、必要な明示的正規化・制約）で必須検証。Web側は生成TypeScript型とZodでUX向け事前検証。Pythonが最終判定し、同じ正常・異常fixtureを両側でテスト。Unicode長の計測方式を実装/テストで固定する。HTMLを評価しない。エラーは入力値を反射しない。

## 成功
HTTP 202 Accepted（受付済み、通知処理は別）:
```json
{"inquiryId":"2a580de2-f11c-49bf-9cb1-260a36093e9b","status":"accepted"}
```
同一Idempotency-Keyで正規化済みpayloadが一致する際は同じID、同じレスポンス。保存期限後は再受付される場合がある。

## エラー契約
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "requestId": "request-id",
    "fields": [{"field":"email","code":"INVALID_FORMAT"}]
  }
}
```
UIはcodeをja/en辞書で翻訳する。Gateway自身の429等は上記形式とは限らない。クライアントはstatusとcontent-typeを検証し、非JSON/通信断にも対応。

| Status | Code | 再送 |
|---|---|---|
| 400 | INVALID_JSON / VALIDATION_ERROR / INVALID_IDEMPOTENCY_KEY | 訂正・新キー |
| 403 | FORBIDDEN / BOT_REJECTED | 再試行を促さず一般案内 |
| 409 | IDEMPOTENCY_CONFLICT | 内容不一致または未削除の期限切れ。確認後、新キー |
| 413 | PAYLOAD_TOO_LARGE | 短く訂正 |
| 415 | UNSUPPORTED_MEDIA_TYPE | 修正 |
| 429 | RATE_LIMITED | Retry-Afterがあれば尊重。なければ待機後同キー |
| 500 | INTERNAL_ERROR | 時間をおいて同キー |
| 503 | SERVICE_UNAVAILABLE | 同上 |

- 429/一時障害の自動再送を無制限に行わない。UIで明示再送（同キー）を優先。ネットワーク切断時は受付済みの可能性があるため同じキー維持。
- ログは成功/エラーcode、duration、requestIdなど。フォーム本文やIP（不要な場合）を記録しない。Gateway access logもbody/headerを除く。
- [OpenAPI 3.1契約案](contact.openapi.yaml) を提供。Phase 2で実装時にPydantic JSON Schema、生成TypeScript型、Web Zodと契約テストを照合しドリフトを検出する。OpenAPI変更時に型を再生成し差分をCIで検査。正規化・制御文字・UTF-8 byte上限・Gateway例外は本文も参照。公開ドメイン未確定のためservers URLは環境別に設定。
