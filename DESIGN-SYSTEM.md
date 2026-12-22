# SORUS ヘッドレス制作キットのデザインシステム

## 設計方針

`starter/src/lib/` がデータ取得・型・ルーティングを担い、`starter/src/styles/` と `samples/<slug>/style.css` が視覚表現を担います。同じ公開 JSON と HTML 構造から、色、組版、レイアウト、動きを切り替えます。視覚表現はブラウザ標準の CSS で実装します。書体は各サンプルの `sample.json` にある Google Fonts の URL から読み込みます。 [データ契約と設定](starter/src/lib/)・[共通 CSS](starter/src/styles/)・[サンプルカタログ](samples/)

## カスケードレイヤー

```css
@layer reset, tokens, base, layout, components, design, motion;
```

`reset` で初期値を整え、`tokens` に色・書体・寸法を置きます。`base` は文字と本文、`layout` はページ構造、`components` はカードやナビゲーション、`design` はサンプル固有の表現、`motion` は共通の動きを担います。

`SORUS_SAMPLE` で読み込む CSS が決まり、レイアウトは `<html data-design="<slug>">` を出力します。`tokens` と `design` のルールをこの属性でスコープし、共通部品への上書きはレイヤー順で解決します。値が空欄なら `kenchiku` を使います。未登録の値はエラーになります。 [ベースレイアウト](starter/src/layouts/BaseLayout.astro)・[サンプル設定](starter/src/lib/sorus-design.ts)・[起動手順](README.md#デザインサンプルを選ぶ)

## 6つのデザインサンプル

| `SORUS_SAMPLE` | 主な書体 | 特徴 |
| :--- | :--- | :--- |
| [`kenchiku`](samples/kenchiku/README.md)（既定） | Plus Jakarta Sans、Noto Sans JP、JetBrains Mono | 無彩色の石材と墨、1pxの水平罫線で組む索引 |
| [`shosai`](samples/shosai/README.md) | Cormorant Garamond、Shippori Mincho、Noto Sans JP | 和紙の紙目と二重罫線。幅のある日本語記事では余白の署名を縦書きにする |
| [`shinbun`](samples/shinbun/README.md) | Playfair Display、Zen Old Mincho、Noto Sans JP、IBM Plex Mono | 新聞紙色とバーガンディ。広い一覧は列幅を変えて組む |
| [`kuro`](samples/kuro/README.md) | Syne、Noto Sans JP、Space Mono | 黒曜石と翡翠の配色。読書進捗と画像にスクロール連動の演出を使う |
| [`garou`](samples/garou/README.md) | Instrument Serif、Shippori Mincho、Inter、Noto Sans JP | 白壁に見立てた背景、額装と作品番号 |
| [`tech-docs`](samples/tech-docs/README.md) | Inter、Noto Sans JP、JetBrains Mono | ティールで現在の章を示し、目次とコードを罫線で囲む |

### 配色トークン（Light / Dark）

各サンプルの `style.css` は、背景に `--canvas` と `--surface`、本文と補助情報に `--text` と `--muted`、リンクとボタンに `--accent` と `--on-accent` を定義します。Dark は `prefers-color-scheme: dark` で切り替わります。 [サンプルカタログ](samples/)

両配色で `--text`・`--muted`・`--accent` と `--canvas`・`--surface` の各組み合わせ、および `--on-accent` と `--accent` の組み合わせを監査します。合格基準は WCAG AA の通常サイズの文字に必要な 4.5:1 です。 [監査の組み合わせ](tools/visual-audit.mjs)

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

依存関係をインストールしたら、`starter/` で `npm run audit:design` を実行します。リポジトリのルートでは `node tools/visual-audit.mjs` が同じ監査を実行します。カタログを読み取り、指定の色の組み合わせ、CSS のレイヤー、モーションガードを検査します。6サンプルと `sample-site`・`minimal-site` の全12組を静的ビルドし、トップの生成と `data-design` を確認します。1つのサンプルを選ぶには `--sample <slug>`、ビルドを省くには `--css-only` を指定します。 [監査スクリプト](tools/visual-audit.mjs)

実ブラウザでは各サンプルを幅 1440px と 390px、Light と Dark、両方のフィクスチャで開きます。

- [ ] トップ、一覧、詳細で見出しに1文字だけの行がなく、長いタイトル、ナビゲーション、目次や添付が画面からはみ出さない。
- [ ] `sample-site` で記事や画像があるときの視線の流れを確認する。トップの固定ページカード2枚のうち片方が孤立せず、画像なしカードに大きな空枠ができない。
- [ ] `minimal-site` では、文字・余白・罫線だけでトップの主役と次の行動が伝わり、空の一覧でも移動先が分かる。
- [ ] 通常時、ホバー時、キーボード操作時に、本文・ボタンの文字・リンクが背景から十分に離れて見える。写真の上や色を合成した面も 4.5:1 以上を確かめる。
- [ ] 動きの軽減設定を有効にしても、内容が読めて、操作やフォーカスの移動を追える。
