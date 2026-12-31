# 3D

3Dは表現の主役だが、情報やナビゲーションを3Dだけに頼らない。

| シーン | 内容 | 代替 | 優先 |
|---|---|---|---|
| HeroGlobe | 粒子の地球、軌道、大気シェーダー | 静止画 | P0 |
| Architecture | AWSノードとデータフロー。ノード選択、経路切替 | HTMLリスト / 2D図 | P0 |
| SkillsConstellation | 技術領域のつながり | 一覧 | P1 |
| Product Configurator | 自作GLBの回転、素材切替 | 静止画 | P1 |
| Generative Art | seed付きの生成表現 | 静止画 | P1 |

## 実装方針
- CanvasはClient Componentで遅延ロードする。HTMLとポスター画像を先に出し、表示サイズを固定する。
- 毎フレームの更新は `useFrame` と ref で行い、setStateしない。
- Architectureのノードと経路は型付きデータで定義し、3DとHTMLの両方を同じデータから作る。
- WebGL不可、読み込み失敗、context lost のときはポスターかHTMLに切り替える。
- 画面外やタブ非表示では描画を止め、不要になったGPUリソースは解放する。
- 外部素材はライセンスを確認する。

## 性能の目安
| 項目 | Desktop | Mobile |
|---|---:|---:|
| fps | 60 | 30 |
| DPR上限 | 1.5 | 1.0 |
| Heroの追加転送量 | 1.5MB | 700KB |
| 粒子数 | 20,000 | 5,000 |

重ければDPR、粒子数、ポストプロセスの順に下げる。
