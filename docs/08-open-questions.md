# 未決事項・承認ポイント

以下はユーザーが明示した確定事項ではない。設計を進めるための暫定推奨であり、Claude Codeが勝手に本番設定に反映しない。

| 項目 | 暫定案 | 解消時期 |
|---|---|---|
| ターゲット案件・肩書 | Full-stack / Cloud / Creative Engineer | Webコピー作成前 |
| 実務経験・公開可能実績 | 本人確認、NDA/顧客名・数値・ロゴ承認 | 公開前 |
| デザイン | A/Cが主役、Bの情報設計。夜宇宙・青/紫アクセント | ワイヤー/実モック承認 |
| Heroモチーフ | 地球＋粒子＋ネットワーク | 3D実装前 |
| ロケール | ja/en、/ は /ja | ルーティング実装前 |
| ドメイン・公開名・問い合わせ先 | 未確定 | DNS/SES作成前 |
| AWSアカウント・環境・region | staging/prod分離、東京提案、証明書はus-east-1 | CDK deploy前 |
| 月額予算 | prod 3,000円アラート目安、staging別。最新版料金で試算 | AWS deploy前 |
| 依存バージョン | Phase 0でJS/TSとPython（3.13候補）双方の対応版・Linux packagingを確認・固定 | Phase 0 |
| 保存期間・削除窓口・Privacy | 90日案、メール/backup/queueも考慮 | Contact公開前 |
| bot防御 | origin guard+throttle+honeypot、必要時WAF/CAPTCHA | 本番公開前 |
| GitHub環境承認 | environment protection、機能制限時手順を作る | CI/CD設定前 |
| SES送達 | verified identity、sandbox解除、正規宛先、DKIM等 | Contact公開前 |
| 3D asset/作品利用 | 本人作成・使用許可済みのみ | 素材追加前 |
| P1/P2 | 実験は1件ずつ、ECS/RAGは予算/公開要否を別判断 | MVP以後 |

確定した変更はADRと関連仕様に反映する。初期パックは設計のみで、実コード、AWS実構成、テスト実行結果、最終UI、料金確定は含まない。
