# SORUS ヘッドレス制作キットのデザインシステム

## 設計方針

`starter/src/lib/` のデータ取得・型・ルーティングと、`starter/src/styles/` の視覚表現を分離します。同じ公開 JSON と HTML 構造から、色、組版、レイアウト、動きを切り替えます。視覚表現はブラウザ標準の CSS で実装します。Tailwind や GSAP などの CSS・アニメーションライブラリへの依存はありません。書体は Google Fonts から読み込みます。 [データ契約と設定](starter/src/lib/)・[スタイル](starter/src/styles/)

## カスケードレイヤー

```css
@layer reset, tokens, base, layout, components, design, motion;
```

`reset` で初期値を整え、`tokens` に色・書体・寸法を置きます。`base` は文字と本文、`layout` はページ構造、`components` はカードやナビゲーション、`design` はプリセット固有の表現、`motion` は共通の動きを担います。

`SORUS_DESIGN` で読み込むプリセット CSS が決まり、レイアウトは `<html data-design="<preset>">` を出力します。`tokens` と `design` のルールをこの属性でスコープし、共通部品への上書きはレイヤー順で解決します。空欄なら `architectural`、未定義のプリセット名はエラーになります。 [ベースレイアウト](starter/src/layouts/BaseLayout.astro)・[プリセット設定](starter/src/lib/sorus-design.ts)・[起動手順](README.md#デザインを選ぶ3つのプリセット)

## 3つの標準プリセット

| `SORUS_DESIGN` | 方向性と書体 | 特徴 |
| :--- | :--- | :--- |
| `architectural`（既定） | スイス建築・ギャラリー。Limestone / Slate に Cobalt。Plus Jakarta Sans と Noto Sans JP、メタ情報は JetBrains Mono | 写真のないヒーローを 1px の方眼で構成。カードの画像は対応ブラウザでホバーやフォーカス時に `object-view-box` でわずかに切り込む |
| `editorial` | 書籍・文芸誌。紙色と赤茶。見出しに Cormorant Garamond と Shippori Mincho、本文に Noto Sans JP | SVG の `feTurbulence` で和紙の紙目を重ね、二重罫線で区切る。幅のある記事画面では日本語の署名を余白に縦書きで置く。カードは `:has()` で件数を見て、広い一覧で2枚なら見開き、3枚以上なら先頭をリード記事として組む |
| `kinetic` | 現代のデジタルスタジオ。Alabaster / Obsidian Graphite に Signal Emerald / Electric Acid-Jade。見出しに Syne と Noto Sans JP、メタ情報に Space Mono | `@container` と `:has(> img)` で画像の有無に応じて先頭カードを組む。読書進捗やギャラリー・本文上部の画像に Scroll-Driven Animations を使う |

### OKLCH トークン（Light / Dark）

`tokens` の定義値です。Dark は `prefers-color-scheme: dark` で切り替わります。 [architectural.css](starter/src/styles/designs/architectural.css)・[editorial.css](starter/src/styles/designs/editorial.css)・[kinetic.css](starter/src/styles/designs/kinetic.css)

| トークン | architectural Light | architectural Dark | editorial Light | editorial Dark | kinetic Light | kinetic Dark |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `--canvas` | `oklch(.967 .012 88)` | `oklch(.183 .018 248)` | `oklch(.956 .025 81)` | `oklch(.19 .026 54)` | `oklch(.974 .005 155)` | `oklch(.138 .008 160)` |
| `--surface` | `oklch(.988 .006 88)` | `oklch(.224 .018 248)` | `oklch(.982 .017 85)` | `oklch(.235 .027 54)` | `oklch(.992 .003 155)` | `oklch(.184 .011 160)` |
| `--surface-elevated` | `oklch(.998 .002 88)` | `oklch(.26 .019 248)` | `oklch(.992 .01 86)` | `oklch(.267 .028 56)` | `oklch(.998 .002 155)` | `oklch(.236 .014 160)` |
| `--tint` | `oklch(.929 .015 86)` | `oklch(.283 .025 248)` | `color-mix(in oklch, var(--canvas) 87%, var(--line))` | `color-mix(in oklch, var(--canvas) 87%, var(--line))` | `oklch(.938 .024 156)` | `oklch(.228 .028 156)` |
| `--text` | `oklch(.213 .016 72)` | `oklch(.942 .013 87)` | `oklch(.248 .036 52)` | `oklch(.948 .023 81)` | `oklch(.162 .014 160)` | `oklch(.962 .007 150)` |
| `--muted` | `oklch(.435 .020 75)` | `oklch(.732 .019 85)` | `oklch(.438 .038 55)` | `oklch(.751 .039 75)` | `oklch(.405 .022 158)` | `oklch(.745 .018 155)` |
| `--line` | `oklch(.815 .017 83)` | `oklch(.407 .025 248)` | `oklch(.735 .049 69)` | `oklch(.45 .046 63)` | `oklch(.805 .018 158)` | `oklch(.345 .018 158)` |
| `--accent` | `oklch(.363 .083 247)` | `oklch(.72 .135 252)` | `oklch(.438 .14 32)` | `oklch(.79 .105 49)` | `oklch(.425 .132 158)` | `oklch(.835 .165 144)` |
| `--accent-hover` | `oklch(.287 .069 247)` | `oklch(.81 .105 252)` | `oklch(.36 .12 32)` | `oklch(.874 .079 61)` | `oklch(.35 .115 158)` | `oklch(.90 .13 144)` |
| `--on-accent` | `oklch(.988 .006 88)` | `oklch(.15 .02 252)` | `oklch(.991 .01 85)` | `oklch(.19 .026 54)` | `oklch(.99 .004 155)` | `oklch(.138 .008 160)` |

3プリセットの Light / Dark とも、監査対象の組み合わせは WCAG AA の通常サイズの文字に必要な 4.5:1 以上です。対象は `--text` と `--muted` をそれぞれ `--canvas`・`--surface` に載せたとき、`--accent` を `--canvas`・`--surface` に載せたとき、`--on-accent` を `--accent` に載せたときです。 [監査の組み合わせ](tools/visual-audit.mjs)

## モダン CSS の使いどころ

- **色と階層。** 知覚的に均等な OKLCH の明度で背景と紙面の差を作ります。`color-mix(in oklch, ...)` は面やホバーの微差に使います。合成後の背景でも文字が読めるか確かめます。
- **和欧混植。** 日本語には `font-feature-settings: 'palt'` と `line-break: strict`、見出しには `text-wrap: balance` を使います。日本語見出しでは対応ブラウザの `word-break: auto-phrase` も活かして1文字だけの行を防ぎます。`clamp()` で文字と余白を調整し、日付には `font-variant-numeric: tabular-nums` で幅の揃った数字を使えます。
- **可変の一覧。** CSS Subgrid でカード間の見出し・抜粋・日付の行を揃えます。`@container` で一覧の実際の幅に応じて組み替え、`:has()` で件数や画像の有無を判定します。2枚なら同じ段でまとまる幅を与え、画像がなければ画像枠を消して本文の高さで組みます。
- **紙目と縦書き。** `feTurbulence` の紙目は操作を遮らない薄いオーバーレイにします。`writing-mode: vertical-rl` は余白の署名など短い要素に使い、狭い画面では横書きに戻します。
- **モーション。** `@media (prefers-reduced-motion: no-preference)` 内で `@view-transition { navigation: auto; }` を有効にします。スクロール連動の演出にはさらに `@supports (animation-timeline: scroll())` や `@supports (animation-timeline: view())` を使います。演出なしでも読める初期状態を作ります。`animation-duration: 0.01ms` で動きを擬似的に無効にする手法は使いません。

### 記事0件・画像なしでも成立する画面

記事0件・表示用の写真なしの `minimal-site` を基準に、サイト名、説明、主要なリンクを文字の大小・余白・罫線でまとめます。記事一覧の空状態は短い案内で扱い、ダミー記事や画像用の空枠を置きません。写真がある状態でも同じ文字の階層が伝わることを確かめます。 [minimal-site のフィクスチャ](fixtures/minimal-site/)

## アンチ AI スロップ原則

- サイトの内容に根拠のないダークネイビーと紫・ラベンダーのグラデーションや、ピル型ボタンの多用を避けます。
- 均質な3列の白い丸角カードや、画像のないカードに巨大な空白枠を並べません。件数と内容に応じて一覧を組みます。
- 書体選びをシステムフォント任せにしません。`text-wrap: initial` で見出しのバランスを崩さず、装飾の上でも文字のコントラストを確保します。
- 動きの軽減設定を無視した演出や、外部 JavaScript アニメーションライブラリへの依存を避けます。

## 自動監査とブラウザでの視覚批評

依存関係をインストールしたら、`starter/` で `npm run audit:design` を実行します。リポジトリのルートでは `node tools/visual-audit.mjs` が同じ監査を実行します。指定の色の組み合わせを両配色で測り、CSS のモーションガードを検査します。3プリセットと `sample-site`・`minimal-site` の全6組を静的ビルドし、トップの生成と `data-design` を確認します。 [監査スクリプト](tools/visual-audit.mjs)

実ブラウザでは各プリセットを幅 1440px と 390px、Light と Dark、両方のフィクスチャで開きます。

- [ ] トップ、一覧、詳細で見出しに1文字だけの行がなく、長いタイトル、ナビゲーション、目次や添付が画面からはみ出さない。
- [ ] `sample-site` で記事や画像があるときの視線の流れを確認する。トップの固定ページカード2枚のうち片方が孤立せず、画像なしカードに大きな空枠ができない。
- [ ] `minimal-site` では、文字・余白・罫線だけでトップの主役と次の行動が伝わり、空の一覧でも移動先が分かる。
- [ ] 通常時、ホバー時、キーボード操作時に、本文・ボタンの文字・リンクが背景から十分に離れて見える。写真の上や色を合成した面も 4.5:1 以上を確かめる。
- [ ] 動きの軽減設定を有効にしても、内容が読めて、操作やフォーカスの移動を追える。
