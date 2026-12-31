# 運用・監視・費用

## 監視
| 指標 | 初期しきい値案 | アクション |
|---|---|---|
| CloudFront 5xx | 5分で5件以上、または十分なサンプルで5%超 | デプロイ状態、origin/CloudFront errorを確認 |
| API 5xx / Lambda error | 5分で3件以上 | requestId・errorCode・DB throttle |
| API/worker Throttles | 5分で継続発生 | Bot/負荷、throttle・concurrencyを確認 |
| API p95 latency | 1.5s超が継続、十分な件数 | cold start、DB、timeout、cache |
| Stream IteratorAge | 5分以上 | consumerのretry、権限、DLQ |
| Failure queue | 可視メッセージ1件以上 | 通知、状態を確認、承認後復旧 |
| stale PENDING / PROCESSING | 5分以上 | 定期チェックまたは手動Query、元データ/lease確認 |
| SES bounce/complaint | 発生時 | 送信停止の要否、認証、宛先、SES制限 |
| AWS Budget | 1,500 / 2,400 / 3,000円相当のアラート目安 | 予測/実績、不要リソース調査 |

しきい値は低トラフィックで調整し、欠測を障害と誤判定しない。SNSの運用通知受信を確認。CloudWatch logは環境別 retention 14〜30日。監視用問い合わせでは本物の顧客情報を使わない。P0では手動状態点検も許容、stale検知を自動化する場合はEventBridgeと限定権限の読み取りLambdaを追加。

## 障害手順
### 画面が表示されない
1. 公開URL/Home/他locale、DNS/TLS、CloudFrontのHTTP statusを確認。
2. CloudWatchでserver functionのエラー、assetsパス・OAC、deploy SHAを確認。
3. 影響を限定し、既知良好版のCDK diffと承認を経てロールバック。旧静的資産が残ることを確認。
4. 3D固有問題は2D/HTML fallbackまたはflagで一時停止。原因・復旧時刻・再発防止を記録。

### 受付エラー
1. 同意・入力エラーではないことを確認。5xx/429、Gateway、Lambda、DBのメトリクスから切り分け。
2. 受付結果が不明ならユーザーに同一内容・同一キーの再送を案内。
3. Botならroute throttle/一時遮断、必要に応じWAFの承認。緊急時でも秘密をログに出さない。

### 受付はできるが通知がない
1. Stream IteratorAge、worker、DLQ、SES送信許可/制限、status GSIを確認。
2. 元レコードの状態・claim/lease・期限を確認。処理中なら待機、SENTなら再送しない。必要な場合のみ承認後FAILED/PENDINGを復旧。
3. SES受理後クラッシュの可能性があるため重複を許容する設計を念頭に、件名のinquiryIdで照合。
4. 失敗イベントに問い合わせ本文をコピーしない。復旧後にキューの処理済みメタデータを削除。監査記録は安全なIDと操作のみ。

### 削除・復元
問い合わせ削除依頼は本人確認・必要性を判断し、権限を持つ運用者が対象IDを突合、DB/メール/別コピー削除の範囲を記録。バックアップ保持とTTLの遅延も説明。復元は隔離し期限切れ情報を再公開/再通知しない。

## コスト設計
料金は未見積り。リージョン・税・為替・Free tier/プラン・使用量に左右されるため、初期3,000円/月は予算目標であり請求上限/見積額ではない。
| ドライバ | 初期想定（試算用、ユーザー確認前） |
|---|---|
| traffic | 10,000 page views/月 |
| CloudFront transfer | 1〜3MB/初回閲覧、CDN配信量を計測 |
| requests | 50,000〜200,000/月、キャッシュ率も計測 |
| API/SES | 問い合わせ100件/月（正常）、異常トラフィック別に試算 |
| storage | assets 1GB、DB少量、log retention 14〜30日 |
| fixed/other | Route 53 hosted zone/ドメイン、Secrets Manager、CloudWatch alarms、PITR、SQS、staging、WAF/CAPTCHAを別考慮 |

AWS Pricing Calculatorでprod/staging、通常/10倍負荷、CloudFrontプラン、Lambda GB-s、ログ取込・保持、RDS/ECS等別デモの固定費を算出し公開前に承認。予算/異常検知は通知であって即時課金停止ではない。長期稼働demo、NAT Gateway、ALB、RDS、Bedrockを初期に構築しない。リリース後、月次で請求・未使用リソース・old asset/log retentionを確認。費用対処の削除は要承認。
