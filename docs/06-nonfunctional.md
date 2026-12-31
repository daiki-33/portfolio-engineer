# 非機能要件・品質目標

目標は未測定の設計基準。公開時に計測条件・結果と差を記録する。

| ID | 指標 | 目標 / 判定 |
|---|---|---|
| NFR-01 | LCP / INP / CLS | 実ユーザーp75: LCP ≤2.5s、INP ≤200ms、CLS ≤0.1。データ不足時はラボ参考 |
| NFR-02 | Lighthouse | Home/Projects/Architecture/Contactのmobile Performance ≥90目標、SEO ≥95、Accessibility ≥95目標。固定環境3回中央値 |
| NFR-03 | 3D負荷 | [Graphics](03-graphics.md)のfps/転送目標、低性能・低速端末のfallback |
| NFR-04 | a11y | WCAG 2.2 AA目標。axe重大違反なし、手動キーボード/スクリーンリーダ/ズームも確認 |
| NFR-05 | 受付可用性 | 月99.9%を目標（個人サイト目標、SLAではない）。Gateway 2xx + 通知状態を別々に計測 |
| NFR-06 | API応答 | stagingの合意した負荷（初期1req/s、30件、正常系・cold/warm別）でp95 <1.5s目標 |
| NFR-07 | 通知遅延 | 正常時95%を1分以内、5分超PENDING/PROCESSINGはアラーム/運用確認 |
| NFR-08 | データ | HTTPS、最小権限、検証済みschema、DynamoDB保持90日案、非公開 |
| NFR-09 | 対応端末 | Chrome/Edge/Firefox/Safari各主要版、iOS Safari/Android Chrome。320px以上 |
| NFR-10 | コスト | 本番低トラフィック、月3,000円を初期アラート目安とする。上限保証なし、ユーザー承認前に確定 |
| NFR-11 | 変更安全性 | reproducible install、CI gate、環境分離、ロールバック演習、ドキュメント更新 |
| NFR-12 | RTO/RPO | 目標 RTO 4h、問い合わせ保存RPO 24h以内の復旧方針（PITRを利用、実測/演習後に確定） |

## 測定
- PR: lint/type/test/build、React client chunk・3Dアセットサイズの退行検査、E2E。
- staging: CloudFront経由の実応答・cache/RSC、問い合わせ合成テスト（SES simulator）、各種フォールバック、Lighthouse固定network/CPU。
- 本番: CloudWatchからエラー・時間・スロットリングを集約。RUMを導入する場合は匿名・同意/保存情報を確認して別ADR。アクセス不足時のp75は「未測定」。
- SLOを満たさない場合、原因（初期bundle、フォント、GPU、初期データ、Lambda cold start）を切り分け、3Dを削るのではなく適応品質を優先して改善。
