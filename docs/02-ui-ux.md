# UI/UX

## 方向性
- **A Futuristic**: 宇宙、ネットワーク、発光。HeroとArchitectureで強く出す。
- **C Creative Technology**: ジェネラティブ表現、質感、実験的な3D。Labやプロジェクトの見せ場に使う。
- **B Architectural**: 余白、グリッド、情報階層、読みやすさ。全ページの土台。

主役はAとC、Bは支える側。意味のない計器やSF風の装飾は並べない。

## ページ
すべて `/ja`、`/en` の配下に置く。

| ルート | 内容 |
|---|---|
| / | 氏名・肩書・提供価値、Hero 3D、得意領域、主な実績、Architectureへの導線、CTA |
| /about | 経歴、仕事観、創作活動 |
| /skills | Frontend / Backend / Cloud / Graphics と関連実績 |
| /projects、/projects/[slug] | 一覧と詳細 |
| /architecture | 構成図、ノード選択、通信経路の切替、2D表示 |
| /contact | フォーム |
| /privacy | 利用目的、保存期間、連絡方法 |
| /lab、/blog | P1 |

どのページからもContactへ進めるようにする。

## トークン(初期案)
- Color: background #080B16、surface #101725、text #F4F7FC、muted #AEBACB、accent #68E0FF、secondary #B3A3FF、error #FF9EAA
- Typography: 英字は幾何学的サンセリフ、日本語は Noto Sans JP 相当。本文16px以上、行高1.6〜1.8
- Spacing: 4/8/12/16/24/32/48/64/96px。コンテンツ幅は最大1280px、本文は最大70ch
- Motion: hover 120〜180ms、遷移 200〜350ms

## 守ること
- 3Dを操作しなくても、すべての情報に到達できる。
- reduced motion では自動回転や粒子の動きを止める。
- Heroはデスクトップで左に文字、右か背面に3D。モバイルは文字を先に出し、3Dは簡略化か静止画。
- フォームはラベル、具体的なエラー、送信中・成功・失敗の表示を用意し、失敗しても入力を消さない。
