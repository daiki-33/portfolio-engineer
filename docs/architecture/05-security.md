# セキュリティ・プライバシー設計

## 脅威と対策
| 脅威 | 実装・運用 | 検証 |
|---|---|---|
| Bot/大量送信 | API Gateway route throttle、Lambda concurrency、honeypot、body limit、Bot対策（必要時WAF/CAPTCHA）、予算/異常アラーム | 限定負荷・直接API検証 |
| CDN迂回 | S3 OAC、Lambda URL IAM+OAC、API origin専用header、API側早期チェック | 直アクセス403、正規アクセス成功 |
| XSS | React自動エスケープ、MDXは信頼済みリポジトリ入力のみ、危険なHTML禁止、CSP | 悪意文字列試験 |
| 不正入力/ヘッダ注入 | schema、byte上限、メールの制御文字拒否、固定To/From、bodyをログしない | 境界/API異常 |
| 情報露出 | error codeのみ、build/env公開区分、個人情報最小化、PIIなしログ | bundle/ログ/レスポンス検査 |
| 資格情報流出 | IAM least privilege、GitHub OIDC、Secrets Manager、ローテーション、secret scan | CDK policy/assertions |
| サプライチェーン | lockfile、frozen-lockfile、依存脆弱性/IaC検査、actions SHA pin | CI、レビュー |
| 不正CDK deploy | prod environment approval、権限分離、差分確認、対象account/region guard | deploy試験 |
| DoSによる費用増 | throttle、上限、Budgets、CloudWatch、必要ならWAF | 模擬試験。Budgetsは強制停止ではない |

## Trust boundary
```mermaid
flowchart TD
  OUT[Untrusted browser / direct caller] --> CF[Public CloudFront]
  CF -->|OAC signed| S3[Private static S3]
  CF -->|OAC signed| NX[Private IAM Lambda URL]
  CF -->|origin header over TLS| GW[Public regional HTTP API]
  OUT -.->|must reject without header| GW
  GW --> H[Lambda guard + validation]
  H -->|permissions: Put/Get| D[Private DynamoDB]
  D --> W[Worker: stream/Get/Update]
  W --> SES[SES send fixed identity]
  S[Secrets Manager] --> H
  G[GitHub OIDC] --> ROLE[Environment-specific deploy role]
```

## Origin・bot防御
- CloudFrontはAPI originに専用ランダムheader（例 X-Origin-Verify）を設定し、viewerから同名headerが転送されないようにする。LambdaがSecrets Manager値と定数時間比較し、欠落/不一致はDB処理前403。CloudFront origin configの参照権限も制限。値はログ・ソース・CDK出力へ出さない。
- これは認証ではなくCDN迂回の軽減策。HTTP API endpointは到達可能で、呼出しコストやDDoSの完全防止にはならない。API Gateway自身のthrottleとLambda予約concurrencyを必須にする。実装時にsecretのCDK動的参照、CloudFront反映、ローテーション（二世代受理→反映確認→旧鍵停止）を検証する。
- 公開前に有効なボット対策を確認。honeypotのみで十分と判断しない。初期トラフィックで許容できない場合、WAF/チャレンジまたは検証付きCAPTCHAの選定・費用承認を行う。本番防御が基準を満たさない場合はフォーム公開延期。
- Same-origin Originヘッダ検査を補助で行う。Originがないcurl等を拒否する方針。Origin/Refererは偽装可能であり認証に用いない。状態変更はPOSTのみ、cookie認証がないMVPでCSRFトークンは必須ではない。将来認証導入時にCSRF対策を設計し直す。

## IAM
| Principal | 許可の最小単位 |
|---|---|
| API Lambda role | 指定ContactTable PutItem/GetItem、特定Secret GetSecretValue、指定ログ |
| Worker role | 対象Stream読取、対象Table Get/Update、指定SES identity SendEmail、失敗先SQS送信、指定ログ |
| OpenNext Lambda role | 実際に必要な静的・cache artifact参照のみ、指定ログ（ContactTable権限なし） |
| CloudFront service principal | 特定ディストリビューションに限定したS3 GetObject / Lambda invoke URL関連権限 |
| GitHub deploy role | OIDC対象repo・environment、必要なCDK deploy/bootstrap roleを制限 |
| Owner/operator | MFA、個人別権限、read/replay/deleteを監査。秘密/PII閲覧は必要時のみ |

## ブラウザ・ログ・個人情報
- HTTPS only、HSTSはドメイン確認後段階適用。Content-Type nosniff、Referrer-Policy strict-origin-when-cross-origin、frame-ancestors none、Permissions-Policy不要機能無効。
- CSPはreport-onlyでNext.js hydration・R3F worker・デコード・画像配信の必要性を検証し、enforce。script-srcの安易なunsafe-eval/unsafe-inline追加を避ける。静的生成とnonceの両立を検証してhash等の方式を決定。
- secrets、token、email、name、message、headers/bodyをアプリログ/CloudWatch/分析へ出さない。ログ保持14〜30日（環境別）。暗号化、最小権限、マスキングを併用。
- Privacyページで問い合わせ情報、目的、保存期間、委託先（AWS）、問い合わせ窓口を本人確認して公開。法令への適合を設計だけで保証しない。実際の同意版を保存し、問い合わせデータとメール・バックアップの削除手順を用意。
- Web公開の監視数値は匿名に集約、少数件から個人識別できる粒度を避ける。公開用APIと生ログの権限を分離。
