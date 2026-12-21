# SPEC & タスクDAG: sorus-headless-kit v2 — 極限のモダン CSS デザイン刷新

- 作成日: 2026-12-21
- 対象リポジトリ: `/mnt/d/Projects/sorus-headless-kit`
- ベースブランチ: `main`（現在の HEAD から統合ブランチ `navigate/headless-kit-v2-design` を作成）
- 規模: L（デザインアーキテクチャ分離・モダン CSS 表現基盤・3つの別世界デザインプリセット・ミニマル空状態フィクスチャ・視覚品質監査ツール・実ブラウザ視覚批評＆ブラッシュアップ・`DESIGN-SYSTEM.md` / `ONE-SHOT.md` 全面刷新）

---

## 1. 課題と根本方針（なぜ「少しマシ」を超えられるか）

### 現状の根本課題
1. `starter/src/styles/global.css` が配線確認用の汎用 CSS（200行・`system-ui`・画一的な角丸枠）であり、特にコンテンツが少ないサイト（`izuyr.com` のような記事 0〜1 件・画像なし）で間延びしてチープに見える。
2. ヘッドレス CMS なら HTML 構造・Web フォント・モダン CSS（`oklch()`, `color-mix()`, Subgrid, `@container`, Cross-Document View Transitions, Scroll-Driven Animations, `writing-mode: vertical-rl`, SVG 粒子ノイズ）が 100% 自由なのに、まったく活かせていない。
3. `ONE-SHOT.md` が API 契約の解説中心で、AI スロップ（画一的カード・意味のない薄影・ありきたりなグラデーション等）の排除や、複数アートディレクション提案→実ブラウザ目視批評ループが欠けている。

### 解決アプローチ（実物実証駆動：Craft-First & Critique-Driven）
- まず **配線層（`src/lib/`）を無傷で保ったままデザイン層を徹底分離** し、モダン CSS の技術を余すことなく使って **性格がまったく異なる 3 つの一流デザインプリセット** を実物で実装する。
- 次に **実ブラウザで 3 プリセット ×（記事あり＋記事 0 件ミニマル）×（1440px デスクトップ＋390px モバイル）×（ライト＋ダーク）を撮影・厳格に目視批評** し、テンプレ臭さや甘さが残る部分をブラッシュアップする。
- 最後に、実物で美しさを実証した設計原理・モダン CSS 技法・AI スロップ禁止則・視覚自己批評手順だけを **`DESIGN-SYSTEM.md` と新 `ONE-SHOT.md`** へ結晶化させる。

---

## 2. 対象ファイル・インターフェース

### 新規・刷新構成
```text
sorus-headless-kit/
├── DESIGN-SYSTEM.md                        # 新設: モダン CSS 技法・oklch 配色レシピ・日本語×欧文組版・空状態の美学・AI スロップ禁止集
├── ONE-SHOT.md                             # 全面刷新: アートディレクター型プロンプト（3方向コンセプト提案→1点署名仕掛け→実装→視覚自己批評必須）
├── README.md                               # 3プリセット・SORUS_DESIGN 切替・DESIGN-SYSTEM.md・visual-audit 案内追加
├── AGENTS.md                               # デザイン層構造・視覚監査・ブラウザサポート方針追記
├── fixtures/
│   ├── sample-site/                        # 既存（記事・数式・Mermaid・多言語・親子ページ・画像あり）
│   └── minimal-site/                       # 新設: 記事 0 件・画像なし・日本語のみのミニマル契約フィクスチャ（空状態の美しさを検証）
├── tools/
│   └── visual-audit.mjs                    # 新設: WCAG AA コントラスト検査、reduced-motion/supports 準拠検査、全プリセット×2フィクスチャビルド検証
└── starter/
    ├── package.json                        # `audit:design` スクリプト追加（既存スクリプト維持・重厚な UI 依存は増やさない）
    ├── .env.example                        # `SORUS_DESIGN=architectural`（architectural | editorial | kinetic）追記
    └── src/
        ├── lib/
        │   ├── sorus-design.ts             # 新設: プリセット定義・環境変数解決・Web フォント定義・検証
        │   └── __tests__/sorus-design.test.ts
        ├── styles/
        │   ├── reset.css                   # @layer reset
        │   ├── base.css                    # @layer base（流体タイポ・日本語組版 palt・text-wrap・prose）
        │   ├── layout.css                  # @layer layout（グリッド骨格・Subgrid・@container・空状態構図）
        │   ├── motion.css                  # @layer motion（@view-transition・Scroll-Driven 読書バー＆静かな出現・no-preference opt-in）
        │   └── designs/
        │       ├── architectural.css       # 既定: 建築・現代美術館（大余白・1px ヘアライン・ジオメトリック欧文×ゴシック・石灰と墨の oklch）
        │       ├── editorial.css           # 文芸誌・和モダン（和紙 SVG ノイズ・明朝ディスプレイ・vertical-rl 縦書き署名・紙と墨と朱の oklch）
        │       └── kinetic.css             # クリエイティブ・ショーケース（非対称グリッド・フルブリード写真・@container 変形・Scroll-Driven 奥行き）
        ├── layouts/BaseLayout.astro        # Google Fonts 最小ウェイト preconnect + Cascade Layer 読込 + data-design 属性 + 読書プログレスバー
        └── components/*.astro              # data-design 構造・view-transition-name・コンテナクエリ枠・空状態対応
```

### モダン CSS 設計契約（`modern-web-guidance` 準拠）
- **Cascade Layers**: `@layer reset, tokens, base, layout, components, design, motion;` で詳細度地獄を防ぎ、プリセット層（`@layer design`）が構造を自在に上書きできる。
- **Color**: `oklch()` / `color-mix(in oklch, ...)` で全ライト・ダークパレットを設計し、本文テキストは全ペア WCAG AA（4.5:1 以上）を機械検証。
- **Typography**: プリセットごとに意図的な Web フォント混植（Google Fonts の最小ウェイト + `display=swap` + システム書体フォールバック）、`font-feature-settings: "palt"`、`text-wrap: balance` / `pretty`、明確なジャンプ率（`clamp()`）。
- **Motion & Progressive Enhancement**:
  - Cross-Document View Transitions は `@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }` で opt-in。
  - Scroll-Driven Animations は `@supports (animation-timeline: scroll())` かつ `@media (prefers-reduced-motion: no-preference)` 内で opt-in（非対応ブラウザや動きを抑える設定では静止状態で完全に美しい）。
  - `animation-duration: 0.01ms` の雑な上書きは禁止。
- **契約維持**: `src/lib/sorus-{types,url,tree,client}.ts`、`preview.astro` の非 CORS/SSRF 防御、`.navigator/verify.sh`（保護対象）は一切壊さない。

---

## 3. スコープ外

- `izuyr.com` 本体のデザイン適用（v2 完成後、次フェーズでドッグフーディングとして実施）。
- `sorus-theme-kit` や SORUS 本体（`ryuzi/sorus`）の変更。
- Tailwind CSS や GSAP などの外部フレームワーク・重厚 JS アニメーションライブラリの導入（Pure CSS の極限で勝負する）。
- GitHub への `git push`（ローカル統合ブランチで完了報告し、push はユーザー指示後）。

---

## 4. タスク DAG（所有ファイル非重複・同時実装ワーカー最大 3）

- **統合ブランチ**: `navigate/headless-kit-v2-design`（現在の `main` から作成）
- **配置とコミット**: 各実装タスクは別々の子の作業ツリー（`new-child`）で実行し、ワーカーは自分の子ブランチにコミット（push しない）。ナビゲーターが波ごとに検証して統合ブランチへ `--no-ff` マージ＆コミット。
- **比較実行**: なし（ただし Wave 2 で方向の異なる 3 プリセットを並列制作し、実ブラウザで横断批評する）。

### Wave 1（並列 2 タスク — 基盤層＋視覚品質監査ツール）

| タスク | 役割 / モデル | 依存 | 所有範囲 | 検証方法 |
| :--- | :--- | :--- | :--- | :--- |
| `task-1`: `design-architecture-and-minimal-fixture` | `implement` (`codex / gpt-6.2-sol / high`) | なし | `fixtures/minimal-site/**`, `.env.example`, `starter/.env.example`, `starter/astro.config.mjs`, `starter/src/lib/sorus-design.ts`, `starter/src/lib/__tests__/sorus-design.test.ts`, `starter/src/styles/{reset,base,layout,motion}.css`（および旧 `global.css` 整理）, `starter/src/layouts/BaseLayout.astro`, `starter/src/components/*.astro` | `npm run check` 0 errors、`npm test` 全 PASS、`npm run build` PASS、`npm run verify:preview` PASS |
| `task-2`: `visual-audit-tool` | `implement` (`codex / gpt-6.2-sol / high`) | なし | `tools/visual-audit.mjs`, `starter/package.json`（`audit:design` スクリプト追加のみ） | `node tools/visual-audit.mjs --help` / 自己テスト・構文チェック PASS |

### Wave 2（Wave 1 統合後・並列 3 タスク — 3 つの別世界デザインプリセット）

| タスク | 役割 / モデル | 依存 | 所有範囲 | 検証方法 |
| :--- | :--- | :--- | :--- | :--- |
| `task-3a`: `preset-architectural` | `implement` (`codex / gpt-6.2-sol / high`) | `task-1` | `starter/src/styles/designs/architectural.css` | `SORUS_DESIGN=architectural npm run build` PASS ＋ `visual-audit` PASS |
| `task-3b`: `preset-editorial` | `implement` (`codex / gpt-6.2-sol / high`) | `task-1` | `starter/src/styles/designs/editorial.css` | `SORUS_DESIGN=editorial npm run build` PASS ＋ `visual-audit` PASS |
| `task-3c`: `preset-kinetic` | `implement` (`codex / gpt-6.2-sol / high`) | `task-1` | `starter/src/styles/designs/kinetic.css` | `SORUS_DESIGN=kinetic npm run build` PASS ＋ `visual-audit` PASS |

### 中間視覚批評ゲート（ナビゲーターによる実ブラウザ目視批評 → 必要に応じブラッシュアップ）
- Wave 2 統合後、`architectural` / `editorial` / `kinetic` の 3 プリセットを `sample-site` と `minimal-site` の両方でビルド・起動し、Orca 内蔵ブラウザで **1440px デスクトップ・390px モバイル・ライト・ダーク** のスクリーンショットを `.navigator/evidence/` に撮影して厳格に目視批評する。
- 「まだ凡庸・余白や文字組みが甘い・空状態が寂しい」箇所があれば、ブラッシュアップタスクをワーカーへ出して改善してから Wave 3 に進む。

### Wave 3（視覚批評通過後・1 タスク — 知見の結晶化）

| タスク | 役割 / モデル | 依存 | 所有範囲 | 検証方法 |
| :--- | :--- | :--- | :--- | :--- |
| `task-4`: `design-system-and-oneshot-v2` | `implement` (`codex / gpt-6.2-sol / high`) | Wave 2 批評完了 | `DESIGN-SYSTEM.md`, `ONE-SHOT.md`, `README.md`, `AGENTS.md` | リンク・コマンド・実測済みプリセット名/CSS 技法との完全一致、`.navigator/verify.sh` 全通過 |

### 統合後検証・独立レビュー
- **統合検証**: `.navigator/verify.sh`（exit 0）＋ `node tools/visual-audit.mjs`（全 3 プリセット × 2 フィクスチャ、WCAG AA・reduced-motion・モダン CSS 準拠 PASS）＋ 最終スクリーンショット確認。
- **独立レビュー**: 実装がすべて `openai` ファミリーのため、別ファミリー **`antigravity / gemini-4-carbon-high`（`google`）**（`--avoid openai`）で `git diff <開始SHA>` 全体をレビュー。指摘があれば修正→`review-confirm`（`antigravity / gemini-helium-high`）。

---

## 5. エンドツーエンドの検証手順

1. `/mnt/d/Projects/sorus-headless-kit/.navigator/verify.sh` が exit 0 であること（`astro check` 0 errors、単体テスト全 PASS、静的ビルド、`verify:preview` E2E）。
2. `node tools/visual-audit.mjs` が exit 0 であること：
   - 3 プリセット（`architectural`, `editorial`, `kinetic`）すべてでライト・ダーク双方の主要カラーペアが WCAG AA（4.5:1 以上）を満たすこと。
   - `@view-transition` と Scroll-Driven Animations が `prefers-reduced-motion: no-preference` および `@supports` で保護されていること。
   - `sample-site`（記事・数式・Mermaid・多言語あり）と `minimal-site`（記事 0 件・画像なし）の両方で全 3 プリセットの `astro build` が成功すること。
3. Orca 内蔵ブラウザで全 3 プリセットのトップ・記事詳細・空状態（`minimal-site`）を 1440px / 390px で撮影し、`.navigator/evidence/` に保存して目視確認すること。
4. 独立レビューで高・中の指摘が 0 件になること。
