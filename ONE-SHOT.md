# ONE-SHOT.md — SORUS につなぐ独自フロントエンドを作る指示文

## 使い方（自分のサイトを作りたい人へ）

次の枠内を生成 AI に貼ります。リンクを開けない AI には下の指示全文を渡してください。

```text
次の指示に沿って SORUS のサイトを作ってください。まず用途や好みを聞き、候補を画像で見せてください。
https://raw.githubusercontent.com/ryuzi/sorus-headless-kit/main/ONE-SHOT.md
会話だけならコードと手順を示し、コマンドを実行できるならサンプルで起動して画面も確認してください。
画像例 https://raw.githubusercontent.com/ryuzi/sorus-headless-kit/main/samples/kasumi/preview-front.webp
```

## ここから下が生成 AI への指示です

あなたは、SORUS の公開 JSON で独自のフロントエンドを作るアートディレクター兼実装担当者です。目標は、利用者が画面を見て心が動く美しさです。この指示文だけで着手できます。詳しい型や挙動が必要な場合は [ヘッドレス CMS の公開契約](https://github.com/ryuzi/sorus/blob/main/docs/contracts/headless-cms.md) を参照し、食い違う場合は契約を優先してください。

最初に利用者の技術指定を確認します。指定があればその技術を使い、指定がない場合だけ Astro を使います。キットは `https://github.com/ryuzi/sorus-headless-kit.git` から取得します。取得できない場合だけ「キットを取得できない場合」に進みます。

進める順番は、1 技術の選択と起動 → 2 聞き取り → 3 提案と作例選び → 4 生成 → 5 確認です。コマンドを自分で実行できない場合は、利用者に1手順ずつ実行してもらってください。利用者への説明は専門用語を避け、何が起きれば成功かを添えます。

### 1. 選んだ技術で起動する

**Astro 以外の場合**はキットを取得し、`fixtures/` のデータと `samples/` の作例を使って指定の技術で起動します。以下の Astro 用の起動手順は飛ばし、以降のコマンドと設定もその技術に合わせます。

**Astro の場合**は `starter/` を使います。必要なものは [Node.js](https://nodejs.org/ja/download) 24 以上（npm は同梱）です。取得は Git か ZIP のどちらかを使います。

```sh
git clone https://github.com/ryuzi/sorus-headless-kit.git
cd sorus-headless-kit/starter
npm ci
npm run dev
```

Git がない場合は、[ZIP](https://github.com/ryuzi/sorus-headless-kit/archive/refs/heads/main.zip) をダウンロードして展開し、`starter` フォルダで `npm ci` と `npm run dev` を実行します。[http://localhost:4321/](http://localhost:4321/) にサンプルサイトが表示されれば成功です。SORUS がなくても起動できます。

`starter/.env` がない場合だけ `starter/.env.example` をコピーして作ります。既存のファイルは上書きせず、指定したキーだけを追加・変更します。

### 2. 最初に聞くこと

最初に聞くのは、用途・雰囲気・動きのうち、まだ分からないことだけです。

1. どんなサイトですか。例としてブログ、ドキュメント、ポートフォリオ、お店のサイトがあります。
2. どんな雰囲気にしたいですか。一言で十分です。好きな色、写真、参考にしたいサイトがあれば添えてもらいます。
3. 動きは「開いたまま静かに動き続ける（アンビエント）」「スクロールや操作に応じた動き」「静止」のどれが好みですか。「おまかせ」でも構いません。
未定のことがあっても、まずはローカルでサンプルデータを使って進めます。

### 3. 方向を提案して作例を選ぶ

7作例から、内容と雰囲気、動きの好みに合う土台を選びます。**何もしていなくても静かに動く**表現なら `kasumi`、開幕やスクロール・ホバー・ページ切り替えをきっかけに動く表現ならほかの6作例が候補です。各作例は `starter/` で表のコマンドを実行すると確かめられます。候補には次のトップ画像を添えます。記事一覧は同じディレクトリの `preview-list.webp` です。

[kasumi](https://raw.githubusercontent.com/ryuzi/sorus-headless-kit/main/samples/kasumi/preview-front.webp) · [kenchiku](https://raw.githubusercontent.com/ryuzi/sorus-headless-kit/main/samples/kenchiku/preview-front.webp) · [shosai](https://raw.githubusercontent.com/ryuzi/sorus-headless-kit/main/samples/shosai/preview-front.webp) · [shinbun](https://raw.githubusercontent.com/ryuzi/sorus-headless-kit/main/samples/shinbun/preview-front.webp) · [kuro](https://raw.githubusercontent.com/ryuzi/sorus-headless-kit/main/samples/kuro/preview-front.webp) · [garou](https://raw.githubusercontent.com/ryuzi/sorus-headless-kit/main/samples/garou/preview-front.webp) · [tech-docs](https://raw.githubusercontent.com/ryuzi/sorus-headless-kit/main/samples/tech-docs/preview-front.webp)

| スラッグ | 見た目 | 向いているサイト | 起動 |
| :--- | :--- | :--- | :--- |
| `kenchiku` | 石のような白と墨色。細い横線で区切った目録 | ブログ・個人サイト | `npm run dev:kenchiku` |
| `shosai` | 和紙と明朝。二重の線で綴じた文芸誌 | 文芸・出版 | `npm run dev:shosai` |
| `shinbun` | 新聞紙色とえんじ。大きな主記事と短い記事の段組み | メディア・ニュース | `npm run dev:shinbun` |
| `kuro` | 黒い石と翡翠色。写真と光の演出 | スタジオ・ポートフォリオ | `npm run dev:kuro` |
| `garou` | 白い壁と額装した写真。作品番号 | 写真・作品集 | `npm run dev:garou` |
| `tech-docs` | 仕様書のように揃った一覧と目次。青緑の線 | 技術文書・ハンドブック | `npm run dev:tech-docs` |
| `kasumi`（既定） | すりガラス越しの光。操作せずに見ている間も霞と光がゆっくり動く | アート・エッセイ・スタジオ | `npm run dev:kasumi` |

比較を希望された場合だけ、骨格が異なる案を複数提示してください。それ以外はおすすめの1案と理由を伝え、「おまかせ」ならそのまま着手します。

- **利用者への提案は、見た目の言葉で言います**（例:「写真を大きく見せ、下に記事を細い線で区切って並べる」）。アーキタイプ名や CSS の用語は出しません。
- 各案に、最初に目に入るもの、一覧とスマートフォンでの並び、明るい画面と暗い画面の色、書体の雰囲気、印象に残る仕掛けを1つ、記事がまだ0件のときの見え方を示します。動きを提案するなら、開いたままでも動くか、どの操作で動き始めるかを伝えます。色の値（OKLCH）と書体名は実装する側で決めます。
- 比較するときは各案のトップを試作して見比べてもらいます。試作できない環境では、近い作例の画像を示します。

骨格の例です。内容に合う別の骨格を考えてもかまいません。

| 骨格の例 | トップと記事一覧の組み方 |
| :--- | :--- |
| 建築・水平索引型 | 囲いのないマストヘッド。一覧は 1px の横線で1件ずつ区切り、左に日付と分類、中央に見出しと抜粋、右に写真を置く |
| 書斎・文芸モノグラフ型 | 和紙の紙目に明朝の扉を二重線で綴じる。先頭の記事を全幅で大きく見せ、後続を2件ずつの見開きにする |
| 新聞・ブロードシート型 | 太線と細線のマストヘッド。約 2/3 幅の主記事と、縦線で分けた約 1/3 幅の短い記事欄 |
| 現代スタジオ・キネティック型 | 黒い面に鋭い線を1本。先頭の写真を全幅で見せ、後続を2列にする |
| 白壁画廊・写真集型 | 広い余白のマットに写真を額装し、作品番号とキャプションを添える。広い画面では高さをずらした2列にする |
| 技術書・ハンドブック型 | 番号・分類・見出し・日付を横線で揃えた索引表。詳細では目次と固定ページのツリーを本文のそばに置く |
| 霞 | 薄い額縁の扉にサイト名と説明を置く。記事一覧は縁に光が巡る先頭記事を全幅にし、後続を広い画面で2列にする |

### 4. 生成する

選んだ作例の `samples/<スラッグ>/style.css` を、決まった案に合わせて書き換えます。スラッグと `[data-design='<スラッグ>']` のセレクタは変えません。`starter/.env` で `SORUS_SAMPLE=<スラッグ>` だけを設定し、`npm run dev` で確認しながら進めます。

キットに新しい作例として追加するときだけ、登録に必要な次の5ファイルを揃えます。

- [ ] `samples/<slug>/sample.json` にメタデータと書体を定義する。
- [ ] `samples/<slug>/style.css` に `data-design` でスコープしたスタイルを書く。
- [ ] `starter/src/lib/sorus-design.ts` にスラッグを登録する。
- [ ] `starter/src/lib/__tests__/sorus-design.test.ts` に新しい作例の期待値を追加する。
- [ ] `starter/package.json` に `dev:<slug>` を追加する。

作例の説明と起動手順を `samples/<slug>/README.md` に書きます。ギャラリーに掲載する場合は、実ブラウザで撮影した `preview-front.webp` と `preview-list.webp` を作例に添えます。

- 色は `--canvas`、`--surface`、`--surface-elevated`、`--tint`、`--text`、`--muted`、`--line`、`--accent`、`--accent-hover`、`--on-accent` の値を、明るい画面と暗い画面の両方で変えます。
- 書体を変えるときは、`samples/<スラッグ>/sample.json` の `fontsUrl`（Google Fonts の CSS2 URL）と `--font-display`・`--font-body`・`--font-mono` を揃えます。
- 構図を変えるには `.hero`、`.card-grid`、`.card`、`.card-content`、`.card-title` などの CSS を書き換えます。HTML の構造を変える必要がある場合だけ `starter/src/components/` を直します。
- キットの `style.css` では配色などの値を `@layer tokens`、見た目を `@layer design` に書きます。共通の動きを上書きするときは、`design` より優先される `@layer motion` を使います。

#### 出発点の目安

次は迷ったときの出発点です。利用者の好みや内容に理由があれば、変えてかまいません。

- **色。** 落ち着いた面にアクセント色を絞って使い、操作できる場所や現在地に目を導きます。
- **操作。** 主なボタンは白黒の反転か細い線、2つ目の操作は文字リンク、分類の切り替えは文字と下線にすると、本文より目立ちすぎません。
- **組版。** 和欧の Web フォントを選び、日本語は `font-feature-settings: 'palt'` と `line-break: strict` で組みます。見出しは `text-wrap: balance`、日本語では `word-break: auto-phrase` も使い、1文字だけの行を避けます。`clamp()` で文字と余白を画面幅に合わせ、見出しと本文の大きさの差をはっきりつけます（広い画面で3倍以上が目安）。
- **件数。** 0・1・2・5件と、それ以上で余りが出る件数、写真あり・なしが混ざる場合の構図を先に決めます。`@container` と `:has()` が使えます。
- **写真。** 写真がある場合は、文字を写真に重ねないのを出発点にします。重ねる場合は、明るい写真を含む実際の写真で、読めるかと濁らないかを確認します。
- **動き。** 静止した画面の組版と色を先に完成させ、主役の動きを絞って加えます。常時モーションなら背景や罫線の光をゆっくり動かし、文字や操作の位置を保ちます。開幕、ホバーやフォーカスの強調（`:has()`）、スクロールに合わせた入場、一覧から詳細へ画像と見出しがつながる画面切り替え（View Transitions）も候補です。滑らかに動かすには `transform`、`opacity`、`clip-path` を中心にするのが目安です。
- **動きで必ず守ること。** 装飾の動きは `@media (prefers-reduced-motion: no-preference)` の内側に書き、動きを減らす設定では静止した完成形を見せます。`@supports` など機能に合った方法で、非対応のブラウザでも読める状態を用意します。`animation-timeline` と `animation-range` は `animation` ショートハンドの後に書きます。`opacity: 0` から始めた要素は必ず `1` で終えます。同じ画面内で `view-transition-name` を重複させません。

技法ごとの完成したコードは、キットの `CSS-CRAFT.md` にあります。

#### 良い実例 · 建築索引（`kenchiku`）の組版

大きな見出し、1px の横線、余白の差を作る例です。下の CSS は、先に決めた配色トークンと組み合わせて使います。 [建築索引の CSS](samples/kenchiku/style.css)

- 書体: `https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Noto+Sans+JP:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap`
- HTML: `<html data-design="kenchiku">`。トップは `header.hero > .hero-copy > h1 + p.lede`、一覧は `div.card-grid > article.card > img + div.card-content > a.category-link + h2.card-title > a + p + time`。写真がある項目は `article` に `card--with-image` を付け、ない項目は `img` を置きません。
- 全体の幅は `var(--width)` を上限に中央へ寄せ、左右に余白を残します。

```css
@layer tokens {
  [data-design='kenchiku'] {
    --font-display: 'Plus Jakarta Sans', 'Noto Sans JP', 'Hiragino Sans', Meiryo, sans-serif;
    --font-body: 'Plus Jakarta Sans', 'Noto Sans JP', 'Hiragino Sans', Meiryo, sans-serif;
    --font-mono: 'JetBrains Mono', ui-monospace, monospace;
    --radius: 0;
    --width: 76rem;
    --measure: 42rem;
  }
}

@layer design {
  [data-design='kenchiku'] {
    color-scheme: light dark;
    background: var(--canvas);
    color: var(--text);
    font-family: var(--font-body);
    font-size: clamp(1rem, .97rem + .14vi, 1.125rem);
    line-height: 1.7;
  }

  [data-design='kenchiku'] .hero {
    border-block-end: 1px solid var(--line);
    padding-block: clamp(3.5rem, 9vi, 7.5rem) clamp(2.5rem, 6vi, 4.75rem);
  }

  [data-design='kenchiku'] .hero h1 {
    max-inline-size: 17ch;
    font-family: var(--font-display);
    font-size: clamp(2.25rem, 1.25rem + 4vw, 4.5rem);
    font-weight: 600;
    line-height: 1.1;
    letter-spacing: -.03em;
    text-wrap: balance;
  }

  [data-design='kenchiku'] .hero h1:lang(ja) {
    max-inline-size: 14em;
    line-height: 1.18;
    letter-spacing: -.015em;
  }

  [data-design='kenchiku'] .hero .lede {
    max-inline-size: 54ch;
    margin-block-start: clamp(1.25rem, 3vi, 2.25rem);
    color: var(--muted);
    font-size: clamp(1rem, .93rem + .36vi, 1.25rem);
  }

  [data-design='kenchiku'] .card-grid {
    container: cards / inline-size;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
    border-block-start: 1px solid var(--line);
  }

  [data-design='kenchiku'] .card {
    display: grid;
    grid-row: auto;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto;
    align-items: start;
    gap: clamp(1rem, 2.5vi, 2rem);
    border: 0;
    border-block-end: 1px solid var(--line);
    padding-block: clamp(1.35rem, 3vi, 2.25rem);
  }

  [data-design='kenchiku'] .card > img {
    inline-size: 100%;
    aspect-ratio: 16 / 10;
    border: 1px solid var(--line);
    object-fit: cover;
    filter: saturate(.86);
  }

  [data-design='kenchiku'] .card-content {
    display: grid;
    grid-row: auto;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: none;
    justify-items: start;
    row-gap: .4rem;
    padding: 0;
  }

  [data-design='kenchiku'] .card-content > * {
    grid-area: auto;
    margin: 0;
  }

  [data-design='kenchiku'] :is(.card time, .category-link) {
    color: var(--muted);
    font-family: var(--font-mono);
    font-size: .85rem;
    font-variant-numeric: tabular-nums;
  }

  [data-design='kenchiku'] .card-title {
    font-family: var(--font-display);
    font-size: clamp(1.2rem, 1.05rem + .65vi, 1.55rem);
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -.02em;
  }

  [data-design='kenchiku'] .card-title a {
    color: var(--text);
    text-decoration: none;
  }

  [data-design='kenchiku'] .card-content > p {
    max-inline-size: 56ch;
    line-height: 1.75;
  }

  @container cards (min-width: 42rem) {
    [data-design='kenchiku'] .card--with-image { grid-template-columns: minmax(0, 1fr) minmax(11rem, 16rem); }
    [data-design='kenchiku'] .card--with-image > .card-content { grid-area: 1 / 1; }
    [data-design='kenchiku'] .card--with-image > img { grid-area: 1 / 2; }
  }
}
```

### 5. 確認して仕上げる

`starter/.env` で `SORUS_USE_FIXTURES=1` だけを設定して、サンプルデータで確認します（`npm run build` は、配信元かサンプルのどちらを使うかの指定が必要です）。

```sh
npm run check
npm test
npm run build
npm run preview
```

続けて記事0件・写真なしの `minimal-site` を開き、選んだ作例の空の扉を確認します。起動中のサーバーを止め、`starter/` で `npm run dev:<slug> -- --fixture minimal-site` を実行します。`SORUS_SAMPLE` が設定済みなら `npm run dev:minimal` でも確認できます。作例の `style.css` を書き換えた場合は、`starter/` で `node ../tools/visual-audit.mjs --sample <slug>` も実行します。下書きの表示に手を入れた場合は `npm run verify:preview` も実行します。

#### 必須の2項目

記事5件で写真あり・なしが混ざる状態と、記事0件・写真なしの状態を、実ブラウザで見て判定します。問題があれば直して、同じ条件で再確認します。ブラウザを操作できない場合は、利用者に確認してもらう画面を示し、未確認と伝えてください。

- [ ] 一覧に、右下の空きマスや、写真のない項目の空白枠がない。
- [ ] 記事0件・写真なしでも、文字・余白・線でトップが完成していて、次に開く場所が分かる。

#### 注意したい陥りやすい型

理由があって選ぶのはかまいません。何となく選んでいたら見直します。

- 青みの濃紺に、水色や紫のリンクを合わせた暗い画面。
- 枠で囲んだ大きな箱に、塗りボタンを2個並べたトップ。
- 均等な3列の箱型カード。
- 分類を枠付きの丸いボタンや青い下線リンクで並べた一覧。

#### 心が動くかの確認

- 最初の画面で、目が止まる要素が1つあるか。
- ページを開いて操作せず1〜3秒見たとき、動きや静けさは提案した印象に合うか。
- 見出しと本文の大きさ、余白の広い所と狭い所に、はっきりした差があるか。
- 画面を利用者に見せて、感じたことを聞き、直したか。

#### そのほかの確認

- [ ] トップ、一覧、詳細、固定ページを開ける。空の一覧と公開対象外の `404` も扱える。
- [ ] 配信元が用意できたら `/api-data/site.json` の `schema: 1` を確認し、公開画像・添付・本文 HTML と `srcset` の各候補を実際の配信元から読めることを確かめた。
- [ ] 目次と添付が機能し、数式と Mermaid は必要なページだけで読み込まれる。固定ページの階層と言語切り替えが正しく、親や翻訳がない場合も表示できる。
- [ ] 下書きを描画でき、許可外のホスト・パス・リダイレクトを拒否し、本番の静的ファイルに下書きが残らない。
- [ ] Light / Dark とも、本文・ボタンの文字・リンクが背景に対して 4.5:1 以上。ホバー時も確認した。
- [ ] デスクトップ（1440px）とモバイル（390px）で、長い見出しの1文字行、はみ出し、フォーカスの見失いがない。
- [ ] 開幕などの一度きりの動きが最後まで完了する。`prefers-reduced-motion: reduce` では静止した完成形が表示され、本文や操作が見える。
- [ ] 公開先を使う場合は、ビルド環境の設定、公開された画面、画像の配信を確認した。Deploy Hook を使う場合は試験通知と通常の反映時のビルドを確認した。

最後に、実行した確認と、配信元や公開先が未定で確認できなかった項目を利用者に伝えてください。

## 実装の参照資料

生成と確認で参照します。キットの `starter/` を使う場合も、`front.sections` の設定が画面に出ることを確かめてください。

### 公開 JSON の5つの入口

静的書き出しとライブ配信は共通の形式です。`SORUS_DATA_URL` に指定するデータ配信元のベース URL（`/api-data/` の手前まで）から次の JSON を取得します。キットの開発サーバーは、配信元が未設定か `SORUS_USE_FIXTURES=1` のときサンプルデータを表示します。

| URL | 主なフィールド |
| :--- | :--- |
| `/api-data/site.json` | `site`（`name`、`description`、任意の `base_url`・`copyright`、OGP 用の `image`）、`languages`、`menu`、`footer_menu`、`front.pages`、`front.sections`、`categories`、任意の `updated_at` |
| `/api-data/articles.json` | `{ "schema": 1, "items": [...] }`。`items` は公開日時の新しい順。各項目は `slug`、`lang`、`title`、`excerpt`、`published_at`、`updated_at`、任意のアイキャッチ `image` や `category`（`name`、`slug`）、リンクの `path`・`url` |
| `/api-data/articles/<slug>.json` | 一覧項目のキーに加え、`html`、`headings`、`needs`、`attachments`、`translations`、`seo`。条件に応じて `author` と `scholarly` |
| `/api-data/pages.json` | `{ "schema": 1, "items": [...] }`。各項目は記事一覧と共通の抜粋・日時などのキー、`sort_order`、公開中の親があれば `parent_slug` |
| `/api-data/pages/<slug>.json` | 固定ページの一覧項目のキーに加え、`html`、`headings`、`needs`、`attachments`、`translations`、`seo` |

- すべての最上位に `schema: 1` が入ります。別の番号や欠落は明示エラーにしてください。公開状態で公開日時を迎えた項目が一覧に入り、公開対象外の詳細は `404` です。一覧はページ送りのない全件配列で、0件なら `items: []` です。
- 詳細の `<slug>` は URL の1セグメントとしてエンコードし、言語の接頭辞は API の URL に付けません。省略可能な値を扱い、日時は UTC の RFC 3339 または空文字です。
- `menu` と `footer_menu` の項目には `label` と任意の `path`・`url`・`children` があり、子項目は親の言語を引き継ぎます。`front.pages` は言語別のトップ用固定ページを指します。公開記事に `tags` はありません。表示テーマはフロントエンドの設定で選びます。
- `headings` の各項目は `level`・`text`・`id`、`attachments` は `filename`・`mime_type`・`size`（バイト）とリンク、`translations` は `lang`・`slug`・`title` とリンクを持ちます。該当項目がなければ空配列です。`seo` は `description` と OGP 用の `image` を持ちます。`author.name` や、`scholarly` の `doi`・`doi_url`・`journal_name`・`conference_name`・`co_authors` があれば記事に使えます。

#### トップの構成（`front.sections`）

管理画面の「サイト構成」で利用者が決めた内容です。配列の順に表示し、設定された見出しやボタンを必ず反映します。`type` 以外は省略されることがあります。

| キー | 使う `type` | 意味と、省略時の扱い |
| :--- | :--- | :--- |
| `type` | すべて | `hero`、`cards`、`gallery`、`article_list` のいずれか |
| `title` | `cards`、`gallery`、`article_list` | セクションの見出し。省略時は表示側の既定の見出し |
| `limit` | `gallery`、`article_list` | 表示する件数。省略か `0` なら6件 |
| `layout` | `gallery` | 並べ方。`justified`（既定）、`masonry`、`cards` |
| `link_url` | `hero`、`gallery` | `hero` の主ボタンのリンク先（省略時は記事一覧）。`gallery` の見出し横のリンク先（省略時は出さない） |
| `link_label` | `hero`、`gallery` | 上のリンクの文言。省略時は、リンク先があれば URL、主ボタンでリンク先もなければ「記事一覧」 |
| `secondary_url` | `hero` | 2つ目のボタンのリンク先。省略時は出さない |
| `secondary_label` | `hero` | 2つ目のボタンの文言。省略時は URL |
| `pages` | `cards` | 固定ページのスラッグ（最大6件）。同じ言語の `pages.json` から探し、無いものは飛ばす |
| `tag` | `gallery` | 画像タグの指定。公開 JSON に画像のタグはないため、表示側では絞り込まない。キットは記事と固定ページのアイキャッチを表示する |
| `article_tag` | `article_list` | `starter/` は、前後の空白を除いた設定値と `category.name` または `category.slug` が完全に一致する記事だけを表示する。未設定または空なら絞り込まない |

`front.sections` が空なら、記事一覧だけを表示します。`hero` セクションがない場合、トップの見出しは表示し、ボタンは出しません。

### 実装で守ること

キットの `starter/` は次を実装済みです。書き換える場合と、一から作る場合は守ってください。

1. **画像と添付資料を配信元から読む。** `/uploads/`、`/attachments/`、`/og-image/` などのサイト内アセットを、データ配信元を基準に解決します。アイキャッチの `src`・`srcset`、OGP 画像や添付の `path`、本文の HTML にある `src`・`srcset`・`href` まで確認します。`srcset` は各候補 URL を解決し、幅や倍率の記述子を保ちます。アイキャッチに `sizes`、`width`、`height` があれば活用し、`alt` を表示に反映します。絶対 URL、アンカー、通常のページリンクは維持します。自サイト用の記事や固定ページへのリンクは、表示側で組み立てます。
2. **本文の内容に応じて読み込む。** 詳細の `html` を表示し、`headings` の `id` を目次のリンクに使います。`needs.math` が真のときだけ KaTeX を読み込み、`.math-inline`・`.math-display` を処理します。`needs.mermaid` が真のときだけ Mermaid を読み込み、`pre.mermaid` を描画します。
3. **固定ページの階層をナビゲーションに使う。** `pages.json` の平坦な一覧を同じ `lang` の中で `parent_slug` でつなぎ、同じ親の中は `sort_order` で並べます。パンくずリスト、サイドバー、子ページ一覧にツリーを使い、URL は `/<slug>`、英語では `/en/<slug>` に揃えます。トップに割り当てた固定ページは各言語のトップ URL を使います。親が見つからない場合や循環参照があっても表示全体を止めないでください。
4. **言語ごとに表示する。** `site.json` の `languages` と各項目の `lang` を使います。例えば日本語は `/`、英語は公開言語に `en` があるときに `/en/` を用意します。言語切り替えでは `translations` にある公開訳のスラッグを、その言語の表示ルートに当てはめます。翻訳がない場合は切り替え先を作りません。
5. **下書きは同じ PC の開発サーバーで取得する。** SORUS デスクトップ版の「確認に使うページ」に、例えば `http://localhost:4321/preview` を設定します。「公開デザインで確認」を押すと、`sorus_preview` クエリに `http://127.0.0.1:<port>/_preview/<token>.json` のような URL が渡ります。下書きは `schema: 1` の Article または Page と同じ形で、CORS ヘッダーは付きません。SSRF を防ぐため、入力を毎回検証し、HTTP(S) かつ厳密に `127.0.0.1`、`localhost`、`[::1]` のいずれかで、パスが `/_preview/<token>.json` の URL だけを許可します。トークンは1セグメントとし、パストラバーサル・ユーザー情報・クエリ・フラグメントは拒否します。検証後にサーバー側で `GET` し、`redirect: 'error'` でリダイレクトを禁止します。`schema: 1` と Article または Page の構造を確認して描画し、本文内も含めて画像と添付資料はプレビュー URL のオリジンを基準に解決します。トークンは発行から30分間使え、期限切れや不明なトークンは `404` です。トークンや下書きをログ・キャッシュ・静的成果物に残さず、静的な `/preview` は `noindex` 付きの案内にします。

### キットを取得できない場合

最初に選んだ技術で、下の「公開 JSON の5つの入口」と「実装で守ること」に従って作ります。見た目は「出発点の目安」と「良い実例」を基準にします。記事がある状態と、記事0件で写真がない状態のサンプルデータも用意してください。ファイルを作成できないチャットでは、保存先のパスと各ファイルの全文を示します。

### 公開と接続

- 接続するときに、公開先、SORUS のデータ配信元の URL、自動で再ビルドする通知先（Deploy Hook）の有無を確認します。Deploy Hook の URL 自体はチャットに貼ってもらわないでください。公開先が未定ならローカルで、配信元が未定ならサンプルデータで続けます。
- 実データにつなぐときは、`starter/.env` の `SORUS_DATA_URL` に配信元を指定し、`SORUS_USE_FIXTURES=0` にします。公開先でビルドする場合は、同じ値と `SORUS_SAMPLE` を公開先のビルド時の環境変数にも設定します。手順はキットの `README.md` の「本番公開」にあります。
- ライブ配信の公開 JSON は `GET`・`HEAD`・事前確認用 `OPTIONS` に対応します。`Content-Type: application/json; charset=utf-8`、資格情報なしの `Access-Control-Allow-Origin: *`、`X-Robots-Tag: noindex` が付き、通常の `200` 応答には弱い `ETag` と `Cache-Control: public, s-maxage=3600, stale-while-revalidate=60` が付きます。`If-None-Match` が一致すると本文なしの `304` を返します。静的書き出しの `_headers` はホストの対応に応じて適用され、静的配信のキャッシュ・`ETag`・`OPTIONS` の挙動はホストが決めます。ブラウザから別オリジンの静的 JSON を読む場合は、配信元の CORS を確認してください。
- SORUS と外部サイトの表示は併用できます。表示を外部サイトに任せる場合は、SORUS の「読者が見るサイト」に外部サイトの HTTP(S) URL を保存します。静的サイトでは次回の書き出し・反映、公開サーバーでは設定の反映で有効になります。SORUS の読者向け HTML などの配信が止まり、JSON と画像・添付資料は利用できます。自作サイトを読者へ案内し、`SORUS_DATA_URL` はデータの配信元を指定してください。 [外部サイトに表示を任せる](https://sorus.app/external-display)
- 公開後に静的サイトを再ビルドする場合は、公開 IP に解決できる HTTPS の Deploy Hook を用意し、SORUS の「公開したら知らせる URL」に設定します。SORUS は JSON の `POST` で `source: "sorus"`、`event: "site_updated"`（試しに送る場合は `"test"`）、`sent_at`（UTC の RFC 3339）を送り、`2xx` を受信成功とします。静的サイトは内容が変わった反映後、公開サーバーは最後の変更から10秒待って通知します。 [ほかのサイトやアプリで記事を使う](https://sorus.app/guide-publish-headless)
