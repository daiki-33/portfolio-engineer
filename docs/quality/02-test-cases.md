# 受入・テストケース一覧

未実施。P0は公開前必須。全ケースは対象環境で実行し、結果と証跡を記録。Test IDと要求/NFRをPRに引用する。

| Case | Req | Level | Given / When | Expected | Pri |
|---|---|---|---|---|---|
| WEB-01 | FR-01 | E2E | ja/en Home直接アクセス | 氏名、提供価値、CTA、ナビ、実績への到達 | P0 |
| WEB-02 | FR-02 | content/E2E | 公開Profile/Skills | 承認済み情報のみ、関連実績に遷移 | P0 |
| WEB-03 | FR-03 | E2E | Projects一覧→詳細 | slug、種別、設計、成果の区分と戻る導線 | P0 |
| WEB-04 | FR-03/FR-10 | unit/build | draft/planned内容 | 未公開内容がsitemap/静的出力に混入しない | P0 |
| WEB-05 | FR-06 | E2E | 日英言語切替 | 同ルート、lang、文言、URLが一貫 | P0 |
| WEB-06 | FR-06 | unit/build | 必須辞書キー欠落 | 検出してビルド/CI失敗 | P0 |
| WEB-07 | FR-07 | E2E | 存在しないslug/locale | 正しい404と戻るリンク | P0 |
| WEB-08 | FR-07 | build/HTTP | 言語ごとの公開ルート | canonical、hreflang、OG、sitemap、robots正しい | P0 |
| WEB-09 | FR-09 | E2E | Lab操作 | 説明、操作、reset、fallback、公開可能な出典 | P1 |
| WEB-10 | FR-10 | E2E | ブログ記事 | メタデータ、タグ、言語、関連リンク | P1 |
| UX-01 | NFR-04/09 | manual | 320px/desktop/200% zoom | 情報欠落、横overflow、操作不可なし | P0 |
| UX-02 | NFR-04 | axe/manual | Tab/Shift+Tab/Esc | visible focus、操作順、trap/escape、重大axeなし | P0 |
| UX-03 | NFR-04 | manual | 読み上げ/色覚 | semantic、状態通知、色以外の情報、contrast | P0 |
| GFX-01 | FR-08 | component/E2E | 通常Hero | 初期HTML→poster→3D、CTA維持 | P0 |
| GFX-02 | FR-08 | E2E | WebGL不可 / import失敗 | 静止画/HTML表示、全ナビ可能 | P0 |
| GFX-03 | FR-08 | E2E/manual | reduced-motion / tab hidden | 自動回転・描画停止 | P0 |
| GFX-04 | FR-04 | unit | graphのnode/edge | ID一意、孤立/参照切れ検出、route data一致 | P0 |
| GFX-05 | FR-04 | E2E | node選択、flow切替、reset | 説明同期、2D/HTML代替・keyboard操作、一致 | P0 |
| GFX-06 | NFR-03 | manual | context lost/restore、連続遷移 | fallback、復帰/再試行、メモリリークなし | P0 |
| GFX-07 | NFR-03 | performance | desktop/mobile測定 | 予算・fps、品質自動調整 | P0 |
| FORM-01 | FR-05 | component | 入力正常→submit | pending、ボタン二重押下防止、202で受付完了 | P0 |
| FORM-02 | FR-05 | component | 入力必須/長さ違反 | 対応箇所エラー、focus、submit阻止 | P0 |
| FORM-03 | FR-05 | E2E | 故障503/通信断 | 入力保持、一般エラー、同キー再送 | P0 |
| FORM-04 | FR-05 | E2E | 429、非JSON、409 | 待機案内/一般エラー/新キーの案内 | P0 |
| FORM-05 | FR-05 | unit/E2E | 日英とプライバシー未同意 | 文言・aria-live、同意未入力送信不可 | P0 |
| PY-01 | NFR-11 | CI/unit | Pythonランタイム+uv.lockで依存同期 | Ruff check/format --check・mypy strict・pytest合格 | P0 |
| PY-02 | NFR-11 | build | Linux/CPU/runtime一致の2つのLambda artifact | handler import、fake event応答、native Pydantic import、secret/dev依存なし | P0 |
| PY-03 | FR-05 | contract | OpenAPI生成型＋Pydantic／Zod共通fixture | 正常・異常判定およびHTTP response schemaの整合、生成差分なし | P0 |
| API-01 | FR-05 | unit/contract | valid payload、origin/keyあり | 202、UUID、保存した状態PENDING | P0 |
| API-02 | FR-05 | unit/contract | invalid schema、unknown field、型違反 | 400、field codeのみ、DB副作用なし | P0 |
| API-03 | FR-05 | contract | malformed JSON、不正Content-Type、16KiB超 | 400/415/413、処理前拒否 | P0 |
| API-04 | FR-05 | unit | 1/100/101文字や20/2000/2001、Unicode、制御文字 | 定義通り境界を受理/拒否 | P0 |
| API-05 | FR-05 | integration | 同一キー・同payloadを2回 | 同一ID、保存は1件 | P0 |
| API-06 | FR-05 | integration | 同一キー・別payload | 409、既存変更なし | P0 |
| API-07 | FR-05 | integration | 同一キー並行10リクエスト | 1件保存、同一結果（Gateway throttleは別検証） | P0 |
| API-08 | FR-05 | integration | 保存中timeout/失敗 | 503または再送、二重保存なし | P0 |
| API-09 | FR-05 | unit | honeypot、keyなし/偽造 | 403/400、書込みなし | P0 |
| API-10 | FR-05 | integration | expiresAt期限切れ | 既存期限切れを誤って受付済み表示しない、409案内 | P0 |
| API-11 | NFR-06 | staging | 1 req/s、30件、cold/warm分離 | p95目標、異常なし、負荷は事前承認 | P0 |
| WORK-01 | FR-05 | unit/integration | Stream INSERT、PENDING | claim→SES mock→SENT、status index削除 | P0 |
| WORK-02 | FR-05 | integration | 2 worker競合 | lease/claim条件、重複処理抑制 | P0 |
| WORK-03 | FR-05 | unit | SENT・削除済み・TTL期限切れイベント | 再送せずskip | P0 |
| WORK-04 | FR-05 | integration | SES throttle/5xx | retryable、状態/部分バッチ失敗正しい | P0 |
| WORK-05 | FR-05 | integration | 設定エラー・最大再試行 | 恒久エラーはFAILEDと警報、上限超過はqueueと警報、承認復旧可能 | P0 |
| WORK-06 | FR-05 | unit | SES accepted後DB update timeout | 二重送信可能性を記録、同ID、retry時lease確認 | P0 |
| WORK-07 | NFR-07 | staging | simulator通知、遅延/失敗 | 1分目標、監視、失敗から復旧可能 | P0 |
| SEC-01 | NFR-08 | staging | S3/Next Lambda URLへの直アクセス | 403など拒否、CloudFront正常 | P0 |
| SEC-02 | NFR-08 | staging | API直/偽header、不正Origin | 403、DB副作用なし、throttle有効 | P0 |
| SEC-03 | NFR-08 | unit/HTTP | XSS/改行入りメール | 入力が評価/ヘッダ注入されない | P0 |
| SEC-04 | NFR-08 | integration | sentinel PII入力→失敗/成功 | response/log/bundleに秘密・PIIなし | P0 |
| SEC-05 | NFR-08 | CDK | IAM assertions、storage | role限定、暗号化、TTL、retain、no public buckets | P0 |
| SEC-06 | NFR-08 | staging | TLS/CSP/headers | HTTPS、必要な機能動作、適切なCSP | P0 |
| INF-01 | NFR-11 | synth | staging/prod CDK構成 | 分離、必要なstack、throttle/alerts、prod retain | P0 |
| INF-02 | NFR-11 | staging | CloudFront assets/API/default、RSC navigation | 各origin正しい、API no-store、日英HTML/RSC混在なし | P0 |
| INF-03 | NFR-11 | manual | OIDC PR/forkと承認済job | untrusted PR deploy不可、対象environmentのみ | P0 |
| PERF-01 | NFR-01/02 | Lighthouse | mobile条件3回、対象4画面 | LCP/CLS/score目標、INPは実ユーザー計測時に評価 | P0 |
| OPS-01 | NFR-10 | manual | 予算/警報設定 | 実受信テスト、cost guardrails、未設定なし | P0 |
| OPS-02 | NFR-12 | staging | rollback/restore演習 | 旧versionに復帰、保存データ維持、目標記録 | P0 |
| OPS-03 | NFR-08 | manual | dummy問い合わせ削除 | DB/メール/backup/queue方針通り、操作監査 | P0 |

結果欄は実施時に別のテストレポートへ日時/環境/commit/証跡付きで記録する。AWS実機試験はコストと送信を伴うため事前承認が必要。
