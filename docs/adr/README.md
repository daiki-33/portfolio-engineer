# Architecture Decision Records

承認状態：ユーザー明示の技術/デザイン方針は確定、具体構成は提案（実装・検証のための基準）。変更時は古い決定を無断削除せず、supersededとして新ADRへリンクする。

| ID | 決定 | 状態 |
|---|---|---|
| ADR-001 | pnpm + Biome + TypeScript strict | 確定（ユーザー指定） |
| ADR-002 | Next App Router / OpenNext AWS + CDK | 推奨 |
| ADR-003 | API分離、Lambda + DynamoDB + SES / Stream | 推奨 |
| ADR-004 | MDX/JSON、日英URL | 推奨 |
| ADR-005 | A/C中心 + BのUIUX品質、R3F | デザイン方針確定／詳細推奨 |
| ADR-006 | GitHub Actions OIDC、環境分離 | 推奨 |
| ADR-007 | RSC cache/no ISR、必要時拡張 | 推奨 |
| ADR-008 | Backend Python + uv + Ruff + Pydantic + pytest | Python確定（ユーザー指定）、詳細推奨 |

## ADR-001: pnpm + Biome
Context: モノレポ、再現性、quality gate。  
Decision: pnpm workspace/catalog、Turbo、Biomeでlint/format/import、tsc別。  
Alternatives: npm/yarn、ESLint+Prettier。今回は採用しない。  
Consequences: Next固有lint等は互換性と不足範囲を検証し他のgateで補う。採用版はPhase 0固定。

## ADR-002: OpenNext + AWS CDK
Context: AWS/フルスタック実証と低固定費。  
Decision: CloudFront/S3/Lambda、OpenNext AWS buildをCDKでデプロイ。  
Alternatives: Amplify Hosting（構築簡単）、ECS（柔軟・固定費）、静的S3のみ（サーバー機能に制約）。  
Consequences: OpenNextが構成をデプロイするわけではない。artifact/handler/cache/OACを設計・実機で検証。不整合があれば選定を再検討。

## ADR-003: 独立API + DynamoDB
Context: 受付と通知、非同期、冪等、低コストでバックエンド設計を実証。  
Decision: API Gateway/Python Lambda（ADR-008）、条件付きPut、DynamoDB Stream、SES worker、固定通知先。軽量なports/adapters。  
Alternatives: Next Route Handlerだけ（境界が簡単）、SES同期（通知障害が受付に影響）、RDS（強い関係/SQL、今回は不要）。  
Consequences: Stream at-least-once、通知重複可能。lease、状態、retry、失敗先、監視、復旧が必須。P1/P2は独立APIで追加。

## ADR-004: Git管理コンテンツ
Context: 更新は本人、公開管理とレビューが重要。  
Decision: MDX/JSON + Zod、/ja /en、翻訳検証。  
Alternatives: CMS/DynamoDB（編集UI/権限/運用負担）。  
Consequences: 更新はbuild/deploy。CMS必要性が顕在化したら追加。

## ADR-005: A/Cの魅力とBの品質
Context: 先進性、アート性、案件獲得の信頼。  
Decision: Futuristic/Creative Technologyを主表現、Architecturalの情報階層、R3F/Three.js。HTML代替と遅延ロード。  
Alternatives: B中心のみ、全画面3Dでナビを置換。  
Consequences: GPU性能・アクセシビリティ評価必須。UIUX確認と実測で調整。

## ADR-006: OIDCと環境分離
Context: 自動化しながら権限・費用・公開を制御。  
Decision: GitHub OIDC、環境別role、非信頼PRは権限なし、prod承認。  
Alternatives: 長期アクセスキー、手動のみ。  
Consequences: trust条件と環境機能確認、初回bootstrapは明示承認。

## ADR-007: MVPキャッシュ方針
Context: App RouterのRSC/HTMLキャッシュ整合性、コンテンツ更新はGit。  
Decision: ビルド時生成主体、hash付きassets CDN、default/API cache disabled、ISRなし。  
Alternatives: 全HTML/RSC cache、ISR即採用。  
Consequences: 初期Lambda呼出し負荷を測定。将来のキャッシュ最適化はRSC variants/headersとOpenNext再検証リソースを実機検証。

## ADR-008: Python backend
Context: ユーザーの技術選定変更。Web/CDKはTSのまま、バックエンドはPythonに切り替える。
Decision: Python 3.13候補、Lambda native handler、uv/uv.lock、Ruff、mypy strict、pytest、boto3、Pydantic v2。OpenAPI 3.1を言語境界、TypeScript型生成と共通contract fixtureで検証。CDKはLambdaのLinux向けzip artifactを組み込む。
Alternatives: TypeScript Lambda（以前の案、採用しない）、FastAPI + Mangum（複数ルート/APIが増えた場合に検討）、コンテナ常時稼働（MVPでは不要）。
Consequences: pnpmとuvの二つのlockfileが必要。BiomeはWeb/CDK、RuffはPython。Linux/architectureに合ったnative依存のビルド検証が必須。ドメイン・データモデル・API契約・AWS構成は維持。

## 新規ADRテンプレート
- ID / title / date / status（proposed, accepted, rejected, superseded）:
- Context / constraints:
- Alternatives and comparison:
- Decision / rationale:
- Consequences / cost / security:
- Verification / test IDs:
- Related docs / supersedes:
