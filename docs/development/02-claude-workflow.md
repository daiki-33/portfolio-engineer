# Claude Codeを用いた開発手順

## 1. セッションの運用
1. リポジトリルートでClaude Codeを開始。CLAUDE.mdとdocs/README.mdを確認。
2. 既存ファイル、Git差分、ブランチ、テスト、設定、実装対象のdocs/ADRを読む。機密を読み取る必要がなければアクセスしない。
3. ユーザーの依頼を要求ID/受入条件へ対応付け、触るファイル、テスト、リスク、設計上の不明点を計画。設計の大きな変更/有料リソースは承認を求める。
4. 設計を先に更新する必要がある場合はADRを作成してレビュー。小さい実装単位で進める。
5. 原則 TDD：受入条件に対応する失敗テスト→最小実装→リファクタ。UIは状態・操作からテスト、IaCはsynth assertions。探索的3Dは先にSpikeし測定後に本実装。
6. 実装後は差分確認、静的解析、型、テスト、build、該当E2E/IaC。失敗したコマンドを無視せず修正、環境不足は未検証を記載。
7. 変更点、テスト結果、残課題、ADR、次の推奨作業を簡潔に報告。commit/push/merge/deployは指示の範囲内のみ。

```mermaid
flowchart TD
  S[依頼・関連docs・git status] --> P[Plan / 受入条件]
  P --> Q{設計変更 / 費用 / 公開 / 破壊操作?}
  Q -->|Yes| A[ユーザー承認]
  Q -->|No| T[テスト作成]
  A --> T
  T --> I[実装 / 最小差分]
  I --> C[check / typecheck / test / build]
  C --> F{合格?}
  F -->|No| I
  F -->|Yes| R[レビュー / docs更新 / 結果報告]
```

## 2. Definition of Ready
- 対応する要求ID、ユーザー価値、入力/出力、エラー/例外、データ境界、デザイン、対象環境、テストが定義されている。
- 不明点はTBD（担当/解消時期）として記載し、公開/費用/個人情報に関わる判断は先行承認。
- 最新バージョン/公式仕様など依存情報は公式ドキュメントを参照し、採用版で再現する。

## 3. Definition of Done
- [ ] 要求/受入条件と仕様に合致（未確認の職歴・成果を創作していない）
- [ ] UIのloading/empty/error/reduced motion/keyboard、該当するモバイル/I18n検証
- [ ] APIの境界、正常/異常/再送、ログ非露出、権限制限を検証
- [ ] pnpm check / typecheck / test / build、Python ruff check/format --check、mypy、pytest、Linux artifact import smoke、該当のintegration/E2E/infra:synthが合格（実行不能な項目は明記）
- [ ] 依存追加は理由・ライセンス・バージョン・lockfileを確認
- [ ] docs/ADR更新、機密・生成物・不要差分がない
- [ ] 実際のテスト結果と未検証事項を報告

## 4. 例：Claude Codeへの依頼テンプレート
```text
CLAUDE.md と docs/README.md を読んでください。
対象: FR-05 Contact API（Phase 2）。
docs/architecture/02-backend.md, 03-api.md, 04-data.md,
05-security.md と docs/quality/02-test-cases.md の該当ケースを確認してください。
実装前に計画と受入条件、変更予定ファイルを提示してください。
先に正常・異常・同一キー再送・競合のテストを用意し、
バックエンドは Python + uv + Ruff + mypy strict + pytest、Web/CDKはpnpm + Biome + TypeScript strictに従い最小実装してください。
実AWSへのdeployや実メール送信は不要です。
結果は変更点、実行したコマンド・成功/失敗、残課題、ADRに整理してください。
```

## 5. Gitワークフロー
- mainを公開準備済みの基準。feature/<short-name>、fix/<short-name>。リポジトリ既存ルールが優先。
- Conventional Commitsの候補：feat, fix, docs, test, refactor, chore, ci。小さな論理単位。
- PR本文：目的・要求ID・差分・スクリーンショット/図（UI変更）・テスト結果・リスク・roll back・未決事項。
- 他者/ユーザーの変更を残す。force push、git reset --hard、無断commit、設計未確認のdependency updateは行わない。
- CLAUDE.mdは短い共通規則、領域詳細はdocs。ルール重複を避け、必要時だけdocsを読込。
