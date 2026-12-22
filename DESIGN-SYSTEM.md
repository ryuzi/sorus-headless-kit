# SORUS ヘッドレス制作キットのデザインシステム

## 設計方針

`starter/src/lib/` がデータ取得・型・ルーティングを担い、`starter/src/styles/` と `samples/<slug>/style.css` が視覚表現を担います。同じ公開 JSON と HTML 構造から、色、組版、レイアウト、動きを切り替えます。視覚表現はブラウザ標準の CSS で実装します。動き、光、奥行きの具体的なレシピは [CSS-CRAFT.md](CSS-CRAFT.md) にまとめています。書体は各サンプルの `sample.json` にある Google Fonts の URL から読み込みます。 [データ契約と設定](starter/src/lib/)・[共通 CSS](starter/src/styles/)・[サンプルカタログ](samples/)

各 `samples/<slug>/` に次のファイルがあります。

| ファイル | 用途 |
| :--- | :--- |
| `sample.json` | `slug`、`name`、`category`、`summary`、`fontsUrl` を定義する作例のメタデータ |
| `style.css` | `tokens` と `design` のレイヤーに置く配色・書体・組版・レイアウト |
| `README.md` | コンセプト、用途、Signature Move、起動手順 |
| `preview-front.webp`、`preview-list.webp` | 実ブラウザで撮影したトップと記事一覧。ギャラリーと作例の README に掲載 |

## カスケードレイヤー

```css
@layer reset, tokens, base, layout, components, design, motion;
```

`reset` で初期値を整え、`tokens` に色・書体・寸法を置きます。`base` は文字と本文、`layout` はページ構造、`components` はカードやナビゲーション、`design` はサンプル固有の表現、`motion` は共通の動きを担います。

`SORUS_SAMPLE` で読み込む CSS が決まり、レイアウトは `<html data-design="<slug>">` を出力します。`tokens` と `design` のルールをこの属性でスコープし、共通部品への上書きはレイヤー順で解決します。`SORUS_SAMPLE` が未設定なら互換設定の `SORUS_DESIGN` を参照し、選択値が空なら `kenchiku` を使います。未登録の値はエラーになります。 [ベースレイアウト](starter/src/layouts/BaseLayout.astro)・[サンプル設定](starter/src/lib/sorus-design.ts)・[作例ギャラリーと起動手順](README.md#デザインを選ぶ6つの作例)

## 6つのデザインサンプル

見出し、本文、等幅の各列は `--font-display`、`--font-body`、`--font-mono` の主書体です。

| `SORUS_SAMPLE` | 見出し（欧文・和文） | 本文 | 等幅 | 空間アーキタイプと Signature Move |
| :--- | :--- | :--- | :--- | :--- |
| [`kenchiku`](samples/kenchiku/)（既定） | Plus Jakarta Sans、Noto Sans JP | Plus Jakarta Sans、Noto Sans JP | JetBrains Mono | **建築・水平索引型**。囲いのないマストヘッドと 1px の水平罫。広い一覧では連番と日付・カテゴリから見出し・抜粋、右の 16:10 の写真へ視線を運ぶ。 |
| [`shosai`](samples/shosai/) | Cormorant Garamond、Shippori Mincho | Noto Sans JP | `ui-monospace` | **書斎・文芸モノグラフ型**。和紙の紙目と二重罫の扉。広い一覧の5件を全幅のリードと見開き2組で組み、幅のある日本語記事の余白に縦書き署名を置く。 |
| [`shinbun`](samples/shinbun/) | Playfair Display、Zen Old Mincho | Noto Sans JP | IBM Plex Mono | **新聞・ブロードシート型**。太細の二重罫と、2/3 幅の主記事、1/3 幅の縦罫付き短報欄。広い一覧の5件を6列で組み、4・5件目は半幅ずつ。英語記事の冒頭はドロップキャップ。 |
| [`kuro`](samples/kuro/) | Syne、Noto Sans JP | Noto Sans JP | Space Mono | **現代スタジオ・キネティック型**。黒曜石の色とエッジの光。広い一覧の先頭に写真があればカードいっぱいに広げ、5件なら後続は2列2段。対応環境ではスクロールに連動して写真の奥行きと読書進捗を示す。 |
| [`garou`](samples/garou/) | Instrument Serif、Shippori Mincho | Inter、Noto Sans JP | `ui-monospace` | **白壁画廊・写真集型**。余白のあるマットに写真を額装し、キャプションの前に `No. 01` のような作品番号を置く。広い画面は段違いの2列で、奇数件の最後は中央の展示にする。 |
| [`tech-docs`](samples/tech-docs/) | Inter、Noto Sans JP | Inter、Noto Sans JP | JetBrains Mono | **技術書・ハンドブック型**。番号・カテゴリ・見出し・日付を横罫で揃える索引。固定ページのツリーと目次は現在地を罫線で示し、コードと引用の囲みを読み分けられるようにする。 |

### 配色トークン（Light / Dark）

各 `style.css` の `@layer tokens` にある色の宣言を掲載します。Dark は `@media (prefers-color-scheme: dark)` で切り替わります。`shosai` の `--tint` と `kuro` の `--edge-light` は同じ式を引き継ぎ、各モードの参照先トークンから色を計算します。 [サンプルカタログ](samples/)

#### `kenchiku`

| トークン | Light | Dark |
| :--- | :--- | :--- |
| `--canvas` | `oklch(.968 .005 85)` | `oklch(.142 .004 80)` |
| `--surface` | `oklch(.985 .003 85)` | `oklch(.182 .005 80)` |
| `--surface-elevated` | `oklch(.996 .002 85)` | `oklch(.222 .006 80)` |
| `--tint` | `oklch(.932 .006 85)` | `oklch(.228 .006 80)` |
| `--text` | `oklch(.165 .005 75)` | `oklch(.932 .006 85)` |
| `--muted` | `oklch(.455 .007 80)` | `oklch(.665 .008 82)` |
| `--line` | `oklch(.825 .006 82)` | `oklch(.305 .006 80)` |
| `--accent` | `oklch(.165 .005 75)` | `oklch(.932 .006 85)` |
| `--accent-hover` | `oklch(.38 .095 250)` | `oklch(.78 .065 245)` |
| `--on-accent` | `oklch(.975 .004 85)` | `oklch(.142 .004 80)` |

#### `shosai`

| トークン | Light | Dark |
| :--- | :--- | :--- |
| `--canvas` | `oklch(.956 .025 81)` | `oklch(.19 .026 54)` |
| `--surface` | `oklch(.982 .017 85)` | `oklch(.235 .027 54)` |
| `--surface-elevated` | `oklch(.992 .01 86)` | `oklch(.267 .028 56)` |
| `--tint` | `color-mix(in oklch, var(--canvas) 87%, var(--line))` | `color-mix(in oklch, var(--canvas) 87%, var(--line))` |
| `--text` | `oklch(.248 .036 52)` | `oklch(.948 .023 81)` |
| `--muted` | `oklch(.438 .038 55)` | `oklch(.751 .039 75)` |
| `--line` | `oklch(.735 .049 69)` | `oklch(.45 .046 63)` |
| `--accent` | `oklch(.438 .14 32)` | `oklch(.79 .105 49)` |
| `--accent-hover` | `oklch(.36 .12 32)` | `oklch(.874 .079 61)` |
| `--on-accent` | `oklch(.991 .01 85)` | `oklch(.19 .026 54)` |

#### `shinbun`

| トークン | Light | Dark |
| :--- | :--- | :--- |
| `--canvas` | `oklch(.962 .014 92)` | `oklch(.152 .009 85)` |
| `--surface` | `oklch(.978 .01 92)` | `oklch(.194 .01 85)` |
| `--surface-elevated` | `oklch(.992 .006 92)` | `oklch(.236 .012 85)` |
| `--tint` | `oklch(.922 .016 90)` | `oklch(.242 .014 85)` |
| `--text` | `oklch(.17 .012 70)` | `oklch(.938 .014 90)` |
| `--muted` | `oklch(.43 .018 75)` | `oklch(.715 .018 88)` |
| `--line` | `oklch(.76 .018 84)` | `oklch(.365 .016 84)` |
| `--accent` | `oklch(.385 .135 18)` | `oklch(.78 .105 24)` |
| `--accent-hover` | `oklch(.30 .115 18)` | `oklch(.86 .08 26)` |
| `--on-accent` | `oklch(.985 .008 92)` | `oklch(.152 .009 85)` |

#### `kuro`

| トークン | Light | Dark |
| :--- | :--- | :--- |
| `--canvas` | `oklch(.974 .005 155)` | `oklch(.138 .008 160)` |
| `--surface` | `oklch(.992 .003 155)` | `oklch(.184 .011 160)` |
| `--surface-elevated` | `oklch(.998 .002 155)` | `oklch(.236 .014 160)` |
| `--tint` | `oklch(.938 .024 156)` | `oklch(.228 .028 156)` |
| `--text` | `oklch(.162 .014 160)` | `oklch(.962 .007 150)` |
| `--muted` | `oklch(.405 .022 158)` | `oklch(.745 .018 155)` |
| `--line` | `oklch(.805 .018 158)` | `oklch(.345 .018 158)` |
| `--accent` | `oklch(.425 .132 158)` | `oklch(.835 .165 144)` |
| `--accent-hover` | `oklch(.35 .115 158)` | `oklch(.90 .13 144)` |
| `--on-accent` | `oklch(.99 .004 155)` | `oklch(.138 .008 160)` |
| `--edge-light` | `color-mix(in oklch, var(--surface-elevated) 70%, transparent)` | `color-mix(in oklch, var(--surface-elevated) 70%, transparent)` |

#### `garou`

| トークン | Light | Dark |
| :--- | :--- | :--- |
| `--canvas` | `oklch(.988 .002 90)` | `oklch(.118 .002 90)` |
| `--surface` | `oklch(.962 .004 88)` | `oklch(.162 .003 90)` |
| `--surface-elevated` | `oklch(.996 .001 90)` | `oklch(.205 .004 90)` |
| `--tint` | `oklch(.935 .005 88)` | `oklch(.21 .005 88)` |
| `--text` | `oklch(.145 .004 80)` | `oklch(.935 .004 90)` |
| `--muted` | `oklch(.45 .006 80)` | `oklch(.67 .006 88)` |
| `--line` | `oklch(.86 .005 85)` | `oklch(.275 .004 88)` |
| `--accent` | `oklch(.22 .012 75)` | `oklch(.88 .018 82)` |
| `--accent-hover` | `oklch(.42 .045 68)` | `oklch(.78 .055 75)` |
| `--on-accent` | `oklch(.988 .002 90)` | `oklch(.118 .002 90)` |

#### `tech-docs`

| トークン | Light | Dark |
| :--- | :--- | :--- |
| `--canvas` | `oklch(.984 .003 230)` | `oklch(.146 .008 240)` |
| `--surface` | `oklch(.962 .005 230)` | `oklch(.186 .01 240)` |
| `--surface-elevated` | `oklch(.997 .002 230)` | `oklch(.228 .012 240)` |
| `--tint` | `oklch(.932 .014 195)` | `oklch(.23 .022 195)` |
| `--text` | `oklch(.175 .012 240)` | `oklch(.935 .007 230)` |
| `--muted` | `oklch(.44 .016 235)` | `oklch(.695 .014 235)` |
| `--line` | `oklch(.845 .01 230)` | `oklch(.315 .012 240)` |
| `--accent` | `oklch(.405 .095 195)` | `oklch(.775 .105 192)` |
| `--accent-hover` | `oklch(.32 .085 195)` | `oklch(.86 .085 192)` |
| `--on-accent` | `oklch(.99 .003 230)` | `oklch(.146 .008 240)` |

## モダン CSS の使いどころ

- **色と階層。** 知覚的に均等な OKLCH の明度で背景と紙面の差を作ります。`color-mix(in oklch, ...)` は面やホバーの微差に使います。合成後の背景でも文字が読めるか確かめます。
- **和欧混植。** 日本語には `font-feature-settings: 'palt'` と `line-break: strict`、見出しには `text-wrap: balance` を使います。日本語見出しでは対応ブラウザの `word-break: auto-phrase` も活かして1文字だけの行を防ぎます。`clamp()` で文字と余白を調整し、日付には `font-variant-numeric: tabular-nums` で幅の揃った数字を使えます。
- **可変の一覧。** CSS Subgrid でカード間の見出し・抜粋・日付の行を揃えます。`@container` で一覧の実際の幅に応じて組み替え、`:has()` で件数や画像の有無を判定します。2枚なら同じ段でまとまる幅を与え、画像がなければ画像枠を消して本文の高さで組みます。
- **紙目と縦書き。** `feTurbulence` の紙目は操作を遮らない薄いオーバーレイにします。`writing-mode: vertical-rl` は余白の署名など短い要素に使い、狭い画面では横書きに戻します。
- **モーション。** `@media (prefers-reduced-motion: no-preference)` 内で `@view-transition { navigation: auto; }` を有効にします。一覧カードのアイキャッチ画像（`--article-image-transition`）と見出し（`--article-title-transition`）に詳細と同じ `view-transition-name` を付けて同時にモーフさせ、同じ画面内で名前を重複させません。スクロール連動の入場やパララックスには、部分対応のブラウザを除くため `@supports ((animation-timeline: view()) and (animation-range: entry))`、ページ全体のスクロールには `@supports (animation-timeline: scroll())` を使い、`animation-timeline` と `animation-range` は `animation` ショートハンドの後に書きます。`@property` の登録はスタイルシートの最上位に置くことが許可され、`tools/visual-audit.mjs` はその `syntax`・`inherits`・`initial-value` をレイヤー外でもエラーにしません。演出なしでも読める初期状態を作ります。`animation-duration: 0.01ms` で動きを擬似的に無効にする手法は使いません。実装とスニペットは [CSS-CRAFT.md](CSS-CRAFT.md) を参照します。

### 記事0件・画像なしでも成立する画面

記事0件・表示用の写真なしの `minimal-site` を基準に、サイト名、説明、主要なリンクを文字の大小・余白・罫線でまとめます。記事一覧の空状態は短い案内で扱い、ダミー記事や画像用の空枠を置きません。写真がある状態でも同じ文字の階層が伝わることを確かめます。 [minimal-site のフィクスチャ](fixtures/minimal-site/)

## アンチ AI スロップ原則

作例を土台に独自サイトを設計するときは、何を最初に読み、次にどこへ進むかに合わせて空間アーキタイプを選びます。トップの見出しと余白、画像と文字の強弱、一覧の行や列の配分に同じ判断を通します。枠付きのヒーローに塗りボタンを2個並べ、記事を均等3列の箱に入れる構図は避けます。

### 95% の物質感ある無彩色と 5% 未満のアクセント

Light / Dark とも写真を除く UI の少なくとも 95% を、石材紙、和紙、新聞紙、白壁、墨チャコール、黒曜石などの低彩度色で組みます。目立つアクセントは最大1色で、各画面の占有面積を 5% 未満に抑え、罫線や現在地を示す点、短いラベルに使います。主 CTA はモノクロ反転か細い罫線、カテゴリフィルターは活字タブと細い下線で組みます。`#0f172a` 相当の青み・紫みの濃紺、明るい水色や紫のリンク・塗りボタンの反復、枠付きピルの羅列は避けます。

5件や写真が混在するときは、水平索引、6列の新聞、全幅リードと2列2段、最後の作品を中央に置く展示など、選んだ骨格で配置を整えます。写真のない項目では文字と余白で行を組み、画像枠を省きます。

## 自動監査とブラウザでの視覚批評

依存関係をインストールしたら、`starter/` で `npm run audit:design` を実行します。リポジトリのルートでは `node tools/visual-audit.mjs` が同じ監査を実行します。ルートから1作例に絞るには `--sample <slug>`、ビルドを省くには `--css-only` を付けます。 [監査スクリプト](tools/visual-audit.mjs)

- **カタログと静的ビルド。** 登録済みスラッグとディレクトリ、メタデータと Google Fonts の CSS2 URL を確認します。6作例 × `sample-site`・`minimal-site` の全12組を静的ビルドし、新しい `starter/dist/index.html` の生成と `<html>` の `data-design` を確認します。
- **通常サイズの文字の WCAG AA。** Light / Dark それぞれで `--text`、`--muted`、`--accent` の各前景色を `--canvas` と `--surface` の両方に対して検査します。`--accent` と `--surface` の組み合わせも対象です。ボタン文字の `--on-accent` と `--accent` を含め、7組すべてで 4.5:1 以上が必要です。
- **レイヤー。** 作例ごとに `@layer tokens` と `@layer design` のブロック、および Dark の配色上書きを求めます。作例と `starter/src/` の CSS で、スタイルルール、キーフレーム、宣言が個別に `@layer` の中にあることを検査します。
- **モーション。** `@view-transition` は `@media (prefers-reduced-motion: no-preference)` の内側、`animation-timeline` は同じメディア条件と `@supports (animation-timeline: …)` の両方の内側に置きます。`@property` の登録とその記述子は最上位に置けます。`animation-duration` に 0 より大きく `0.01ms` 以下の値があればエラーになります。ガイドの考え方は [CSS-CRAFT.md](CSS-CRAFT.md) にあります。

実ブラウザでは各サンプルを幅 1440px と 390px、Light と Dark、両方のフィクスチャで開きます。次の5項目で画面を見比べ、気になる箇所は幅・配色モードとともに記録し、修正後に同じ条件で確認します。

### 生成 AI らしさを点検する5項目

- [ ] ダークモードが青み・紫みのダークネイビーに水色や紫のリンクを合わせた配色になっていない。
- [ ] トップのヒーローが枠付き箱と塗りボタン2個の組み合わせになっていない。
- [ ] 5件や写真あり・なしが混在する記事一覧に、右下の空きマスや写真のない項目の空白枠がない。
- [ ] カテゴリフィルターや項目内のカテゴリが、枠付きピルや青い下線リンクの羅列になっていない。
- [ ] 記事0件・写真なしでも、文字・余白・罫線で扉が完成し、次に開ける場所が分かる。

### 組版・操作の確認

- [ ] トップ、一覧、詳細で見出しに1文字だけの行がなく、長いタイトル、ナビゲーション、目次や添付が画面からはみ出さない。
- [ ] `sample-site` で記事や画像があるときの視線の流れを確認する。トップの固定ページカード2枚のうち片方が孤立せず、画像なしカードに大きな空枠ができない。
- [ ] 通常時、ホバー時、キーボード操作時に、本文・ボタンの文字・リンクが背景から十分に離れて見える。写真の上や色を合成した面も 4.5:1 以上を確かめる。
- [ ] 動きの軽減設定を有効にしても、内容が読めて、操作やフォーカスの移動を追える。
