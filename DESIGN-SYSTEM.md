# SORUS ヘッドレス制作キットのデザインシステム

## 設計方針

`starter/src/lib/` がデータ取得・型・ルーティングを担い、`starter/src/styles/` と `samples/<slug>/style.css` が視覚表現を担います。同じ公開 JSON と HTML 構造から、色、組版、レイアウト、動きを切り替えます。視覚表現はブラウザ標準の CSS で実装します。動き、光、奥行きの具体的なレシピは [CSS-CRAFT.md](CSS-CRAFT.md) にまとめています。書体は CSS で指定し、別の書体用 CSS が必要なら `sample.json` の `fontsUrl` にサイト内の絶対パスまたは HTTP(S) URL を指定します。ローカル書体やシステム書体だけなら省略できます。 [データ契約と設定](starter/src/lib/)・[共通 CSS](starter/src/styles/)・[サンプルカタログ](samples/)

作例の制作を始めるときは、`samples/<slug>/` に `sample.json`、`style.css`、`README.md` を用意します。`tools/visual-audit.mjs` は登録済み作例の `sample.json` と `style.css` を検査できるので、WebP の撮影前から実行できます。公開ギャラリーに載せるときは、実ブラウザで撮影したトップと記事一覧の WebP を添えます。 [作例の追加手順](README.md#新しい作例を足すとき)

| ファイル | 用途 |
| :--- | :--- |
| `sample.json` | `slug`、`name`、`category`、`summary`、`fontsUrl` を定義する作例のメタデータ |
| `style.css` | `tokens` と `design` のレイヤーに置く配色・書体・組版・レイアウト。`motion` で共通の動きを上書きできる |
| `README.md` | コンセプト、用途、Signature Move、起動手順 |
| `preview-front.webp`、`preview-list.webp` | 実ブラウザで撮影したトップと記事一覧。ギャラリーと作例の README に掲載 |

## カスケードレイヤー

この節は kit 内部の約束です。kit の共通 CSS と作例を保守しやすくするためのもので、自分のサイトの美しさの条件ではありません。kit の監査を使う場合は合わせます。

```css
@layer reset, tokens, base, layout, components, design, motion;
```

`reset` で初期値を整え、`tokens` に色・書体・寸法を置きます。`base` は文字と本文、`layout` はページ構造、`components` はカードやナビゲーション、`design` はサンプル固有の表現、`motion` は共通の動きを担います。

`SORUS_SAMPLE` で読み込む CSS が決まり、レイアウトは `<html data-design="<slug>">` を出力します。作例の各セレクタはカンマで区切った枝ごとに `[data-design='<slug>']` で始め、ネストでは親のスコープを引き継ぎます。単独の `:root` は使いません。`SORUS_SAMPLE` が未設定か空なら `kasumi` を使います。未登録の値はエラーになります。 [ベースレイアウト](starter/src/layouts/BaseLayout.astro)・[サンプル設定](starter/src/lib/sorus-design.ts)・[作例ギャラリーと起動手順](README.md#デザインを選ぶ7つの作例)

[FrontSections.astro](starter/src/components/FrontSections.astro) の `revealSections` で、作例ごとに共通の入場を使うか決めます。「霞」では文字を動かさず背景や輪郭に動きを絞るため、セクションに `.reveal-in` を付けません。 共通の動きを差し替える場合は、`@layer design` より優先される `@layer motion` に書き、`data-design` で対象を指定します。

## 7つのデザインサンプル

作例は出発点です。下の型にない骨格を作ってもかまいません。
 以下は各作例の選択例です。
見出し、本文、等幅の各列は `--font-display`、`--font-body`、`--font-mono` の主書体です。

| `SORUS_SAMPLE` | 見出し（欧文・和文） | 本文 | 等幅 | 空間アーキタイプと Signature Move |
| :--- | :--- | :--- | :--- | :--- |
| [`kenchiku`](samples/kenchiku/) | Plus Jakarta Sans、Noto Sans JP | Plus Jakarta Sans、Noto Sans JP | JetBrains Mono | **建築・水平索引型**。囲いのないマストヘッドと 1px の水平罫。広い一覧では連番と日付・カテゴリから見出し・抜粋、右の 16:10 の写真へ視線を運ぶ。 |
| [`shosai`](samples/shosai/) | Cormorant Garamond、Shippori Mincho | Noto Sans JP | `ui-monospace` | **書斎・文芸モノグラフ型**。和紙の紙目と二重罫の扉。広い一覧の5件を全幅のリードと見開き2組で組み、幅のある日本語記事の余白に縦書き署名を置く。 |
| [`shinbun`](samples/shinbun/) | Playfair Display、Zen Old Mincho | Noto Sans JP | IBM Plex Mono | **新聞・ブロードシート型**。太細の二重罫と、2/3 幅の主記事、1/3 幅の縦罫付き短報欄。広い一覧の5件を6列で組み、4・5件目は半幅ずつ。英語記事の冒頭はドロップキャップ。 |
| [`kuro`](samples/kuro/) | Syne、Noto Sans JP | Noto Sans JP | Space Mono | **現代スタジオ・キネティック型**。黒曜石の色とエッジの光。広い一覧の先頭に写真があればカードいっぱいに広げ、5件なら後続は2列2段。対応環境ではスクロールに連動して写真の奥行きと読書進捗を示す。 |
| [`garou`](samples/garou/) | Instrument Serif、Shippori Mincho | Inter、Noto Sans JP | `ui-monospace` | **白壁画廊・写真集型**。余白のあるマットに写真を額装し、キャプションの前に `No. 01` のような作品番号を置く。広い画面は段違いの2列で、奇数件の最後は中央の展示にする。 |
| [`tech-docs`](samples/tech-docs/) | Inter、Noto Sans JP | Inter、Noto Sans JP | JetBrains Mono | **技術書・ハンドブック型**。番号・カテゴリ・見出し・日付を横罫で揃える索引。固定ページのツリーと目次は現在地を罫線で示し、コードと引用の囲みを読み分けられるようにする。 |
| [`kasumi`](samples/kasumi/)（既定） | Cormorant Garamond、Shippori Mincho | Plus Jakarta Sans、Noto Sans JP | IBM Plex Mono | **霞**。すりガラスのような扉の背後で光と霞が漂う。広い一覧は先頭記事を全幅にし、縁に光を巡らせ、後続を2列に組む。 |

### 配色トークン（Light / Dark）

配色の値は、各作例の `style.css` の `@layer tokens` が正本です。Light の値と、`@media (prefers-color-scheme: dark)` の中の Dark の値が並んでいます。

[`kenchiku`](samples/kenchiku/style.css)・[`shosai`](samples/shosai/style.css)・[`shinbun`](samples/shinbun/style.css)・[`kuro`](samples/kuro/style.css)・[`garou`](samples/garou/style.css)・[`tech-docs`](samples/tech-docs/style.css)・[`kasumi`](samples/kasumi/style.css)

共通して使うトークンは、`--canvas`（地）、`--surface`・`--surface-elevated`・`--tint`（面）、`--text`・`--muted`（文字）、`--line`（線）、`--accent`・`--accent-hover`（アクセント）、`--on-accent`（アクセントの上の文字）です。

## モダン CSS の使いどころ

- **色と階層。** 知覚的に均等な OKLCH の明度で背景と紙面の差を作ります。`color-mix(in oklch, ...)` は面やホバーの微差に使います。合成後の背景でも文字が読めるか確かめます。
- **和欧混植。** 日本語には `font-feature-settings: 'palt'` と `line-break: strict`、見出しには `text-wrap: balance` を使います。日本語見出しでは対応ブラウザの `word-break: auto-phrase` も活かして語の切れ目を整えます。`clamp()` で文字と余白を調整し、日付には `font-variant-numeric: tabular-nums` で幅の揃った数字を使えます。
- **可変の一覧。** CSS Subgrid でカード間の見出し・抜粋・日付の行を揃えます。`@container` で一覧の実際の幅に応じて組み替え、`:has()` で件数や画像の有無を判定します。2枚なら同じ段でまとまる幅を与え、画像がなければ画像枠を消して本文の高さで組みます。
- **紙目と縦書き。** `feTurbulence` の紙目は操作を遮らない薄いオーバーレイにします。`writing-mode: vertical-rl` は余白の署名など短い要素に使い、狭い画面では横書きに戻します。
- **モーション。** `@media (prefers-reduced-motion: no-preference)` 内で `@view-transition { navigation: auto; }` を有効にします。一覧カードのアイキャッチ画像（`--article-image-transition`）と見出し（`--article-title-transition`）に詳細と同じ `view-transition-name` を付けて同時にモーフさせ、同じ画面内で名前を重複させません。スクロール連動の入場やパララックスには、部分対応のブラウザを除くため `@supports ((animation-timeline: view()) and (animation-range: entry))`、ページ全体のスクロールには `@supports (animation-timeline: scroll())` を使い、`animation-timeline` と `animation-range` は `animation` ショートハンドの後に書きます。演出なしでも読める初期状態を作ります。kit では `@property` の登録をスタイルシートの最上位に置きます。実装とスニペットは [CSS-CRAFT.md](CSS-CRAFT.md) を参照します。

### 記事0件・画像なしでも成立する画面

記事0件・表示用の写真なしの `minimal-site` を基準に、サイト名、説明、主要なリンクを文字の大小・余白・罫線でまとめます。記事一覧の空状態は短い案内で扱い、ダミー記事や画像用の空枠を置きません。写真がある状態でも同じ文字の階層が伝わることを確かめます。 [minimal-site のフィクスチャ](fixtures/minimal-site/)

## 色と構図の出発点

作例を土台に独自サイトを設計するときは、何を最初に読み、次にどこへ進むかに合わせて骨格を選びます。トップの見出しと余白、画像と文字の強弱、一覧の行や列の配分に同じ判断を通します。ここに書く内容は迷ったときの出発点で、理由があれば変えてかまいません。

### 色

写真を除く画面の大部分を低彩度の面（石材紙、和紙、新聞紙、白壁、墨チャコール、黒曜石など）で組み、アクセントを絞ると失敗しにくくなります（目安は 95 対 5）。色が主役の作例も作れます。どの色を何の役割（操作、現在地、面）に使うかは決めておきます。

### 操作と一覧の配置例

実画面で主な操作を見つけられ、どの分類を選択中か、どこで切り替えられるかが分かる。

例えば、5件や写真が混在するときは、水平索引、6列の新聞、全幅リードと2列2段、最後の作品を中央に置く展示など、選んだ骨格で配置を整えます。写真のない項目では文字と余白で行を組み、画像枠を省きます。

## 自動監査とブラウザでの視覚批評

Chrome（Edge は `BROWSER_CHANNEL=msedge`）と依存関係をインストールしたら、`starter/` で `npm run audit:design` を実行します。リポジトリのルートでは `node tools/visual-audit.mjs` が同じ監査を実行します。ルートから1作例に絞るには `--sample <slug>`、ビルドを省くには `--css-only` を付けます。 [監査スクリプト](tools/visual-audit.mjs)

- **カタログと静的ビルド。** フォルダーとメタデータを照合し、作例とフィクスチャの組ごとに空のディレクトリへビルドします。トップと記事一覧の `data-design`、本文の計算済み `font-family` の先頭と `--font-body` の一致を確認します。外部通信は遮断するため、書体ファイルの取得と実際の字形は別途ブラウザで確認します。
- **通常サイズの文字の WCAG AA。** Light / Dark それぞれで、不透明な単色トークンの組み合わせをブラウザで計算した色から検査します。`--text`、`--muted`、`--accent` の各前景色と `--canvas`、`--surface` の6組に、ボタン文字の `--on-accent` と `--accent` を加えた7組で 4.5:1 以上が必要です。
- **レイヤー。** 作例ごとに `@layer tokens` と `@layer design` のブロック、および Dark の配色上書きを求めます。作例と `starter/src/` の CSS で、スタイルルール、キーフレーム、宣言が個別に `@layer` の中にあることを検査します。
- **モーション。** `@view-transition` が `@media (prefers-reduced-motion: no-preference)` 内にあり、`animation-timeline` が同じメディア条件と `@supports (animation-timeline: …)` の両方の内側にあることを検査します。`@property` の登録とその記述子は最上位に置けます。

半透明の霞を重ねた画面の実効コントラストと、操作時の動きの軽減は、自動監査の両モーション設定での初期表示に加えて実ブラウザで確認します。各サンプルを幅 1440px と 390px、Light と Dark、両方のフィクスチャで開きます。下の必須項目を満たし、気になる箇所は幅・配色モードとともに記録して、修正後に同じ条件で確認します。 [常時モーションの確認手順](CSS-CRAFT.md#無操作での動きを実ブラウザで確認する)

### 画面の必須項目と注意点

必須は次の2項目です。

- [ ] 一覧を順に読めて、末尾の項目が孤立せず、写真のない記事に空の画像枠が残らない。読み順が明確なら右下に意図した余白を置ける。
- [ ] 記事0件・写真なしでも、文字・余白・罫線で扉が完成し、次に開ける場所が分かる。

### 組版・操作の確認

- [ ] 実画面で主な操作を見つけられ、どの分類を選択中か、どこで切り替えられるかが分かる。

- [ ] トップ、一覧、詳細で幅を連続的に変え、見出しの語が不自然に分割されず、文字欠けがなく、長いタイトル、ナビゲーション、目次や添付が画面からはみ出さない。
- [ ] `sample-site` で記事や画像があるときの視線の流れを確認する。トップの固定ページカード2枚のうち片方が孤立せず、画像なしカードに大きな空枠ができない。
- [ ] 通常時、ホバー時、キーボード操作時に、本文・ボタンの文字・リンクが背景に対して 4.5:1 以上になる。写真や半透明の霞に重ねた文字は、合成後の背景でコントラストを確かめる。霞が動くときは複数の時点で測る。
- [ ] `prefers-reduced-motion: reduce` で装飾のアニメーションが止まり、静止した画面で本文を読めて、操作やフォーカスの移動を追える。
