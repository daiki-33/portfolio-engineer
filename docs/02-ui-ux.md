# UI/UX設計 — A/Cを主役に、Bで品質を担保

## 方向性
- **A Futuristic**: 宇宙・ネットワーク・発光・インタラクション。HeroとArchitectureで強く表現。
- **C Creative Technology**: 独自のジェネラティブ表現、質感、色彩、実験的な3D。Labやプロジェクトの見せ場に反映。
- **B Architectural**: 余白、グリッド、情報階層、整列、読みやすさ、ナビゲーション。全ページの土台だが、見た目をBだけに寄せない。
- 演出は機能として意味がある場所に配置する。採用担当が3Dを操作しなくても情報を取得できる。SF風のUI装飾や意味のない計器を並べない。

## IA / ルート
| ルート（ja/en） | 主目的・構成 | A/C/B |
|---|---|---|
| /[locale] | 氏名・肩書・短い提供価値・Hero 3D・Focus areas・Selected projects・Architecture teaser・CTA | A+C強、B |
| /about | 経歴/仕事観/創造的活動（公開可の事実） | B+C |
| /skills | Frontend / Backend / Cloud / Graphics、技術別実績リンク | B+A |
| /projects | 一覧、タグ/カテゴリ、種別、公開済み詳細 | B+C |
| /projects/[slug] | 背景、課題、制約、役割、具体的設計、成果、技術/図、次の行動 | B+C |
| /architecture | 現行構成、ノード選択、通信経路の切替、2D/HTMLビュー | A+C+B |
| /contact | フォーム、プライバシー説明、成功・失敗 | B |
| /privacy | 運営者、利用目的、保存/削除、連絡方法（事実確認後） | B |
| /lab、/lab/[slug] | 実験一覧/操作・解説・デモ（P1） | C+A+B |
| /blog、/blog/[slug] | 技術記事（P1） | B |
| not-found | 迷った場合のHome/Projectsへの導線 | B+A |

```mermaid
flowchart TD
  H[Home] --> A[About]
  H --> S[Skills]
  H --> P[Projects]
  P --> D[Project detail]
  H --> R[Architecture]
  H --> L[Lab P1]
  L --> LD[Lab detail]
  H --> B[Blog P1]
  B --> BD[Article]
  H --> C[Contact]
  C --> PR[Privacy]
  D --> C
  R --> C
```

## コンポーネント・ビジュアルトークン（初期案）
- Color: background #080B16、surface #101725、text #F4F7FC、muted #AEBACB、accent #68E0FF、secondary #B3A3FF、error #FF9EAA。発光は背景・強調用、本文の視認性を優先。最終コントラストを実測。
- Typography: 英字は幾何学的サンセリフ、日本語はNoto Sans JP相当。セルフホスト可能なライセンスのフォントを使用。本文16px以上、行高1.6〜1.8。見出しはclampで可変。
- Spacing: 4/8/12/16/24/32/48/64/96px。コンテンツ幅最大1280px、本文最大70ch。モバイル余白20px、デスクトップ48px目安。
- Grid: デスクトップ12列、タブレット8列、モバイル4列。カードは情報単位ごとに。幅320pxから横スクロールなし。
- Components: GlobalHeader、LocaleSwitcher、PrimaryCTA、ProjectCard、SkillGroup、ArchitectureViewer、AccessibleNodeList、ContactForm、StatusMessage、ErrorBoundary、Footer。
- Motion: hover 120–180ms、遷移200–350ms目安。reduced-motionは画面移動、回転・粒子の自動アニメを停止。フォーカスを隠さない。
- Hero desktop: 左に文字とCTA、右または背面に3D（文字との重なりを制限）。mobile: テキスト先、3Dは単純化または静止画。
- 3Dモードを明示し、2D切替、リセット、キーボード操作に対応。ヒントだけでなく全機能に代替操作を用意。

## UI状態・受入条件
| 対象 | 必須状態 |
|---|---|
| コンテンツ | loading（必要時）、empty（掲載未確定は非公開）、404、error |
| 3D | poster、loading、interactive、reduced-motion、unsupported、context-lost、restore/2D |
| フォーム | idle、invalid、submitting、accepted、retryable-error、rate-limited、nonretryable-error |
| モバイルナビ | open/closed、Esc、フォーカス管理、外側へのフォーカス漏れなし |

3DラベルはHTMLにも存在させ、色だけで通信状態を区別しない。フォームはラベル、具体的なエラー、aria-live、適切な入力タイプを用いる。画像には代替テキスト（装飾は空alt）。全画面のUIUXを実測とキーボード操作で評価。WCAG AA目標。

## デザイン確認
先に desktop/mobile のHome、Architecture、Project detail、Contactのワイヤーフレームを確認し、実装前に色・タイポ・演出方針をユーザー承認。デザインの最終アセット、フォント、テーマ色は暫定。
