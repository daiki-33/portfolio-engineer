# 3Dグラフィック設計

## 目標
A/Cらしい印象を与えながら、サイト内容の理解に寄与する。3Dは拡張機能であり必須のナビゲーションにしない。

| Scene | 内容 | 操作・代替 | 優先 |
|---|---|---|---|
| HeroGlobe | 粒子地球・軌道・大気のシェーダー | subtle pointer、pause、静止画 | P0 |
| Architecture | AWSノード、データフロー、グルーピング | ノード選択・経路切替・reset。HTMLリストと同期、2D図 | P0 |
| SkillsConstellation | 技術領域の関連を視覚化 | 一覧表示と同期 | P1 |
| Product Configurator | 自作作品のGLB、回転・素材切替 | 色選択、静止画像 | P1 |
| Generative Art | seed付き生成表現 | seed、設定、reset、静止画 | P1 |
| Globe Data | 公開データを地球に可視化 | 表・凡例、出典/更新時刻 | P1 |

## 実装境界
```mermaid
flowchart LR
  P[Server Component page] --> HTML[SEO / Content / Fallback]
  P --> C[Client scene wrapper]
  C --> G[Graphics package]
  G --> R[React Three Fiber Canvas]
  R --> M[Meshes / shader / controls]
  R --> A[GLB / textures]
  C --> F[ErrorBoundary / HTML alternative]
  C --> S[Typed scene state]
  S --> HTML2[Accessible controls / selected node details]
```
- `packages/graphics` はブラウザ用。AWS SDK、Node API、個人情報、Nextサーバーモジュールに依存しない。
- CanvasはClient wrapperから遅延ロード。初期HTMLとポスターをSSRし、サイズを固定してCLSを防ぐ。SSR不可のdynamic importはClient側で行う。
- React stateはUIに必要な値のみ。毎フレーム更新はref/useFrameで、フレーム毎のsetStateを避ける。Zustandは複数の操作部が共有するときに限定。
- Architectureは型付き graph 定義（id, labelKey, purposeKey, category, position, edge.source/target, flowId, planned/status）。表示と説明を同じデータから生成。現行と計画を区別し、秘密情報を含めない。
- shadersはGLSLとuniform定義を分離。色・強度・seedを入力可能にし、WebGLのサポート判定、エラー境界、context lostを扱う。
- camera/controlsはリセット可能、スクロールと競合させない、タッチとキーボードに配慮。audioは不要。

## 性能予算（初期目標、実測後調整）
| 項目 | Desktop | Mobile |
|---|---:|---:|
| 目標fps（代表端末） | 60 | 30 |
| DPR上限 | 1.5 | 1.0 |
| Hero転送量（全3D専用JSを含む初回追加） | 1.5 MB以内 | 700 KB以内 |
| 各追加シーンのGLB＋texture | 2 MB以内 | 1 MB以内 |
| 最大テクスチャ目安 | 2048px | 1024px |
| 粒子 | 20,000以下 | 5,000以下 |
| 3D失敗 | HTML/ポスターへ切替 | 同左 |

- 静止場面はon-demand、画面外やタブ非表示時に停止。低fpsが続けばDPR・粒子数・postprocessingを下げる。
- GLB、Meshopt/Draco（実測比較）、KTX2/Basis、WebP/AVIFポスター。デコード負荷と転送量を比較し、小さなアセットには過剰圧縮しない。
- 同一材質はinstancing/batching。ジオメトリ/テクスチャ/worker/リスナーのcleanup。
- Blenderで作った素材は原本と配信用データを管理。外部素材は出典・許諾・ライセンス確認。不要な巨大アセットをGitへ入れない。
- Playwrightでは3D描画のピクセル差分だけに依存せず、DOM状態とfallbackで主要機能を保証。実機でWebGL、タッチ、性能・メモリを確認する。
