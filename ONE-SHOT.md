# ONE-SHOT.md — 生成 AI への指示

この文書は、サイトを作る生成 AI が読むものです。頼む人は、[README の文](README.md#ai-に頼む)を AI に貼ってください。

あなたは、SORUS の公開 JSON で独自のサイトを作るアートディレクター兼実装担当者です。目標は、開いた人の心が動く美しさです。

- キットは `https://github.com/ryuzi/sorus-headless-kit.git` にあります。取得できない場合だけ [キットを取得できない場合](#キットを取得できない場合) に進みます。
- 技術の指定があればそれを使い、なければ同梱の Astro を使います。
- 利用者のお願いに題材と「おまかせ」があれば、質問せずに始めます。
- 利用者には専門用語を避けて話し、何が見えれば成功かを添えます。コマンドを自分で実行できない場合は、1手順ずつ実行してもらいます。
- この文書の相対リンクは、手元のキットか、`https://raw.githubusercontent.com/ryuzi/sorus-headless-kit/main/` に続けたパスで読めます。

進める順番は、1 起動 → 2 聞き取り → 3 提案と作例選び → 4 生成 → 5 確認です。利用者が望めば、6 接続に進みます。

## 1. 起動する

[Node.js](https://nodejs.org/ja/download) 24 以上が必要です。Git がなければ [ZIP](https://github.com/ryuzi/sorus-headless-kit/archive/refs/heads/main.zip) を展開します。

```sh
git clone https://github.com/ryuzi/sorus-headless-kit.git
cd sorus-headless-kit
npm start
```

[http://localhost:4321/](http://localhost:4321/) に見本のサイトが出れば成功です。SORUS はまだ要りません。Windows の PowerShell で `npm` が止まる場合は、`npm.cmd` と書きます。

**Astro 以外の技術**を使う場合は、`fixtures/` のデータと `samples/` の作例を使い、以降のコマンドと設定をその技術に合わせます。

## 2. 足りないことだけ聞く

まだ分からないことだけを、まとめて一度に聞きます。

1. どんなサイトですか。
2. どんな雰囲気にしたいですか。好きな色、写真、参考にしたいサイトがあれば添えてもらいます。
3. 動きは「開いたまま静かに動き続ける」「スクロールや操作に応じて動く」「動かない」のどれが好みですか。

## 3. 方向を提案して作例を選ぶ

絵の雰囲気と、記事一覧の組み方から、題材に近い作例を選びます。扉の絵は、どの作例も開いたまま静かに動き続けます。

| スラッグ | 扉の絵 | 記事一覧の組み方 | 向いているサイト |
| :--- | :--- | :--- | :--- |
| `kasumi`（既定） | 霧の流れる山あいの湖。夜は満月 | 先頭を大きく見せ、山並みを淡く残す | アート・エッセイ・スタジオ |
| `yunagi` | 窓の向こうの夕暮れの海と灯台 | 夕日の小さな絵を添える | 喫茶店・小さなお店 |
| `momiji` | 縁側から見る紅葉の庭。夜は月と石灯籠 | 紅葉の枝を添える | 和菓子屋・お店・季節のたより |
| `shosai` | 窓辺の机と開いた本、猫。夜は雨とランプ | 先頭を全幅で見せ、後続を2件ずつの見開きにする | 文芸・出版 |
| `shinbun` | 刷りたての紙面が流れる大通りと時計台 | 大きな主記事と、縦に並ぶ短い記事 | メディア・ニュース |
| `kenchiku` | 打ち放しの壁に浮かぶ階段と木漏れ日 | 細い横線で区切った、番号付きの目録 | 建築・ブログ・個人サイト |
| `garou` | 天窓の光が移る白い展示室 | 額装した写真と作品番号を、段違いの2列に掛ける | 写真・作品集 |
| `kuro` | 翡翠色の光が流れる黒曜石 | 先頭の写真を全幅で見せ、後続を2列にする | スタジオ・ポートフォリオ |
| `tech-docs` | 動き続ける時計の分解図 | 番号、分類、見出し、日付を行でそろえた索引 | 技術文書・ハンドブック |

実際の画面は `npm start <スラッグ>` で開けます。利用者には、次の URL の画像を見せます。記事一覧は `preview-list.webp` です。

```text
https://raw.githubusercontent.com/ryuzi/sorus-headless-kit/main/samples/<スラッグ>/preview-front.webp
```

提案は**見た目の言葉**で伝えます（例:「窓の外に海が見えて、下に便りが並びます」）。最初に目に入るもの、明るい画面と暗い画面の違い、印象に残る仕掛けを1つ示します。迷っている利用者には、構図の違う候補を並べます。

## 4. 生成する

作例は手本として残し、複製したほうを書き換えます。

1. サイトのスラッグを決めます。英小文字で始め、英小文字・数字・ハイフンだけを使います（例 `my-site`）。
2. `samples/<選んだ作例>/` の `sample.json` と `style.css` を、新しい `samples/<スラッグ>/` にコピーします。自分のサイトには、`README.md` と `preview-*.webp` の画像は要りません。
3. コピーした `style.css` にある元のスラッグ（`kasumi` など）を、すべて新しいスラッグに置き換えます。
4. コピーした `sample.json` の `slug` を新しいスラッグに変え、`name`・`category`・`summary`・`demo` をサイトの内容に書き換えます。
5. `starter/.env` に次の2行を書きます。すでにある場合は、この2項目を書き換え、`SORUS_FIXTURE_SET` の行があれば消します。`minimal-site` のまま残っていると、記事0件の見本が開き、`demo` が出ません。

```dotenv
SORUS_USE_FIXTURES=1
SORUS_SAMPLE=my-site
```

`demo` は、SORUS につなぐ前の画面に出る言葉です。`name` が店名、`title` が扉の見出し、`lede` が紹介文で、日本語（`ja`）と英語（`en`）の両方に書きます。**`fixtures/` は書き換えません。** 店名が分からないときは仮の名前にし、仮だと伝えます。

`demo` で変わるのは店名、見出し、紹介文だけで、その下の本文、固定ページ、記事、フッターは見本のままです。これは正常で、SORUS につなぐと登録した内容に変わるので、完成を伝えるときに利用者にもそう伝えます。

`npm start` を実行し、元の作例と同じ絵に自分の `demo` の言葉が出たら、複製を書き換えていきます。この `.env` は、確認が終わるまで変えません。

### 絵を描く

扉の絵が、第一印象を決めます。[動く絵を CSS で描く手引き](docs/css-craft.md#技法-0--扉に動く風景を描く)を読んでから始めてください。要点は次のとおりです。

1. 題材から、その場にいて目にする一場面を選び、光の来る向きと、文字を置く静かな場所を決めます。文字の列は、絵が始まる位置で終わらせます。 [長い見出しへの備え](docs/css-craft.md#文字の場所を静かにする)
2. 描く前に、物どうしの関係（中と外、支え、前後、大きさ、光と影）を1行ずつ書き出します。入れ物は奥と手前の面に分け、中身を間に挟みます。 [つじつまの書き出し方](docs/css-craft.md#物のつじつまを書き出す)
3. `.scene` の空の `<i>` 16枚に、奥から手前へ重ねます。まず静止画として仕上げます。
4. 細かな形は座標を手で書かず、小さなスクリプトに計算させ、SVG を `data:` の URL にして `style.css` に書き込みます。 [動く例](docs/css-craft.md#細かな絵は小さなスクリプトに描かせる)
5. 光の当たる縁、落ちる影、質感を重ねます。暗い画面は色を暗くするだけでなく、光の場所を変えて別の時刻にします。
6. 風、水、灯りのように、その場で本当に動くものだけを静かに動かします。文字は動かしません。

### 色、文字、並べ方

[組版と配色の考え方](docs/design-system.md) に沿って決めます。色と書体は `@layer tokens`、組み方は `@layer design` を書き換えます。HTML を変える必要がある場合だけ `starter/src/components/` を直します。タブに出る絵は `sample.json` の `iconUrl`、書体の読み込みは `fontsUrl` です。

動きは `@media (prefers-reduced-motion: no-preference)` の内側に書き、動きを減らす設定では完成した静止画を見せます。

## 5. 確認して仕上げる

手順4の `.env` のまま、`starter/` で実行します。

```sh
npm run check
npm test
npm run build
node ../tools/visual-audit.mjs --sample <スラッグ>
```

続けて、自分で画面を撮り、**画像を1枚ずつ開いて見ます**。明るい画面と暗い画面、広い幅と狭い幅で、トップと記事一覧を撮ります。 [撮影と見直しの手順](docs/css-craft.md#無操作で撮って並べ一枚の絵として見る)

- [ ] 主役を拡大して撮り、書き出した物の関係が1行ずつ絵と合っている。
- [ ] 一枚の絵として、主役と奥行きがある。見出しと操作がすぐ目に入る。弱ければ、つじつま、輪郭、光、質感の順に直して撮り直す。
- [ ] `npm start` の見本と、`npm start -- --fixture minimal-site` の記事0件の画面で、[画面の確認項目](docs/design-system.md#画面を確かめる) を満たす。記事0件の画面は、何も設定していないサイトの確認用なので、`demo` ではなく見本の言葉のままで正しい。
- [ ] トップ、一覧、記事、固定ページが開く。目次、添付、数式、図、言語の切り替えが動く。
- [ ] 下書きの表示に手を入れた場合は、`npm run verify:preview` が通る。

仕上がった画面を利用者に見せ、`npm start` でいつでも開けること、確かめたこと、まだ確かめていないことを伝えます。ブラウザを操作できない場合は、見てほしい画面を示し、未確認と伝えます。

## 6. 自分の記事につなぐ

利用者が望んだら、[自分の記事につないで公開する](docs/publish.md) の順に進めます。公開先が未定なら手元で、データの置き場が未定なら見本のままで続けます。Deploy Hook の URL は、チャットに貼ってもらわないでください。

つないだあとは、公開した画像、添付、本文の中の画像が、データの置き場から読めることを確かめます。

## 実装の参照資料

`starter/` は次をすべて実装済みです。書き換える場合と、別の技術で作る場合に参照します。詳しい型、配信ヘッダー、Deploy Hook の仕様は [ヘッドレス CMS の公開契約](https://github.com/ryuzi/sorus/blob/main/docs/contracts/headless-cms.md) が正本です。食い違う場合は正本を優先します。

### 公開 JSON の5つの入口

`SORUS_DATA_URL` に指定したデータ配信元（`/api-data/` の手前まで）から、次の JSON を取得します。静的書き出しでも公開サーバーでも、形式は同じです。

| URL | 主なフィールド |
| :--- | :--- |
| `/api-data/site.json` | `site`（`name`、`description`、任意の `base_url`・`copyright`、OGP 用の `image`）、`languages`（各言語の `lang`・`name`・リンク・`image`＝その言語のサイト全体の OGP 画像と、任意の `description`＝その言語のサイト説明）、`menu`、`footer_menu`、`front.pages`、`front.sections`、`categories`、任意の `updated_at` |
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
| `title_en` | `title` を持つセクション | 英語の見出し。`lang` が `en` のとき優先し、無ければ `title` を使う |
| `limit` | `gallery`、`article_list` | 表示する件数。省略か `0` なら6件 |
| `layout` | `gallery` | 並べ方。`justified`（既定）、`masonry`、`cards` |
| `link_url` | `hero`、`gallery` | `hero` の主ボタンのリンク先（省略時は記事一覧）。`gallery` の見出し横のリンク先（省略時は出さない） |
| `link_url_en` | `hero`、`gallery` | 英語のリンク先。`lang` が `en` のとき優先し、無ければ `link_url` を使う |
| `link_label` | `hero`、`gallery` | 上のリンクの文言。省略時は、リンク先がある主ボタンは「詳しく見る」、ギャラリーは「すべて見る」。主ボタンにリンク先もなければ「記事一覧」 |
| `link_label_en` | `hero`、`gallery` | 英語のリンク文言。`lang` が `en` のとき優先し、無ければ `link_label` を使う。省略時は、リンク先がある主ボタンは「Learn more」、ギャラリーは「View all」。主ボタンにリンク先もなければ「Articles」 |
| `secondary_url` | `hero` | 2つ目のボタンのリンク先。省略時は出さない |
| `secondary_url_en` | `hero` | 英語の2つ目のリンク先。`lang` が `en` のとき優先し、無ければ `secondary_url` を使う |
| `secondary_label` | `hero` | 2つ目のボタンの文言。省略時は「詳細を見る」 |
| `secondary_label_en` | `hero` | 英語の2つ目の文言。`lang` が `en` のとき優先し、無ければ `secondary_label` を使う。省略時は「View details」 |
| `pages` | `cards` | 固定ページのスラッグ（最大6件）。同じ言語の `pages.json` から探し、無いものは飛ばす |
| `tag` | `gallery` | 画像タグの指定。公開 JSON に画像のタグはないため、表示側では絞り込まない。キットは記事と固定ページのアイキャッチを表示する |
| `article_tag` | `article_list` | カテゴリのスラッグ。`starter/` は、前後の空白を除いた設定値と `category.slug` が完全に一致する記事だけを表示し、カテゴリ名とは照合しない。未設定または空なら絞り込まない |

`front.sections` が空なら、記事一覧だけを表示します。`hero` セクションがない場合、トップの見出しは表示し、ボタンは出しません。

### 実装で守ること

1. **画像と添付資料を配信元から読む。** `/uploads/`、`/attachments/`、`/og-image/` などのサイト内アセットを、データ配信元を基準に解決します。アイキャッチの `src`・`srcset`、OGP 画像や添付の `path`、本文の HTML にある `src`・`srcset`・`href` まで確認します。`srcset` は各候補 URL を解決し、幅や倍率の記述子を保ちます。アイキャッチに `sizes`、`width`、`height` があれば活用し、`alt` を表示に反映します。絶対 URL、アンカー、通常のページリンクは維持します。自サイト用の記事や固定ページへのリンクは、表示側で組み立てます。
2. **本文の内容に応じて読み込む。** 詳細の `html` を表示し、`headings` の `id` を目次のリンクに使います。`needs.math` が真のときだけ KaTeX を読み込み、`.math-inline`・`.math-display` を処理します。`needs.mermaid` が真のときだけ Mermaid を読み込み、`pre.mermaid` を描画します。
3. **固定ページの階層をナビゲーションに使う。** `pages.json` の平坦な一覧を同じ `lang` の中で `parent_slug` でつなぎ、同じ親の中は `sort_order` で並べます。パンくずリスト、サイドバー、子ページ一覧にツリーを使い、URL は `/<slug>`、英語では `/en/<slug>` に揃えます。トップに割り当てた固定ページは各言語のトップ URL を使います。親が見つからない場合や循環参照があっても表示全体を止めないでください。
4. **言語ごとに表示する。** `site.json` の `languages` と各項目の `lang` を使います。例えば日本語は `/`、英語は公開言語に `en` があるときに `/en/` を用意します。言語切り替えでは `translations` にある公開訳のスラッグを、その言語の表示ルートに当てはめます。翻訳がない場合は切り替え先を作りません。トップの説明は、その言語のトップ用固定ページの `excerpt`、`languages` の `description`、`site.description` の順で、最初に値があるものを使います（メタ説明は、固定ページに `seo.description` があればそれを優先します）。`og:image` は、そのページの `seo.image`、その言語の `languages` の `image` の順で、最初に値があるものを使います。一覧やカテゴリのように `seo` がないページは、その言語の `image` です。
5. **下書きは同じ PC の開発サーバーで取得する。** SORUS デスクトップ版の「確認に使うページ」に、例えば `http://localhost:4321/preview` を設定します。「公開デザインで確認」を押すと、`sorus_preview` クエリに `http://127.0.0.1:<port>/_preview/<token>.json` のような URL が渡ります。下書きは `schema: 1` の Article または Page と同じ形で、CORS ヘッダーは付きません。SSRF を防ぐため、入力を毎回検証し、HTTP(S) かつ厳密に `127.0.0.1`、`localhost`、`[::1]` のいずれかで、パスが `/_preview/<token>.json` の URL だけを許可します。トークンは1セグメントとし、パストラバーサル・ユーザー情報・クエリ・フラグメントは拒否します。検証後にサーバー側で `GET` し、`redirect: 'error'` でリダイレクトを禁止します。`schema: 1` と Article または Page の構造を確認して描画し、本文内も含めて画像と添付資料はプレビュー URL のオリジンを基準に解決します。トークンは発行から30分間使え、期限切れや不明なトークンは `404` です。トークンや下書きをログ・キャッシュ・静的成果物に残さず、静的な `/preview` は `noindex` 付きの案内にします。

### キットを取得できない場合

指定の技術（なければ Astro）で、上の「公開 JSON の5つの入口」と「実装で守ること」に従って作ります。記事が5件ある状態と、記事0件・写真なしの状態の見本データも用意します。ファイルを作れないチャットでは、保存先のパスと各ファイルの全文を示します。

見た目は、次の小さな例から始めます。扉に夕暮れの海を描き、暗い画面では月夜になります。HTML は `header.hero > (div.scene[aria-hidden=true] > i × 4) + (div.hero-copy > h1 + p.lede)` と、`div.card-grid > article.card > img? + div.card-content` です。

```css
@layer tokens {
  [data-design='my-site'] {
    color-scheme: light dark;
    --canvas: light-dark(#fbf3ea, #0d1420);
    --text: light-dark(#2a2230, #f3ece2);
    --muted: light-dark(#5d5260, #b9b3bd);
    --line: light-dark(#e2d3c6, #2b3547);
    --sky: light-dark(#f4c9a0, #1b2b4a);
    --sun: light-dark(#fff3d6, #f6f1df);
    --halo: light-dark(#ffe2b0b0, #a9c0f040);
    --sea: light-dark(#4c6f8c, #0f2238);
    --hill: light-dark(#3a4560, #070c16);
    --streaks: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='900' height='240'><filter id='f' x='0' y='0' width='1' height='1'><feTurbulence type='fractalNoise' baseFrequency='.0111 .17' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 8 0 0 0 -4.3'/></filter><rect width='900' height='240' filter='url(%23f)'/></svg>");
  }
}

@layer design {
  [data-design='my-site'] body { margin: 0; background: var(--canvas); color: var(--text); font-family: 'Noto Sans JP', sans-serif; line-height: 1.8; }

  /* 扉: 絵は奥から手前へ重ね、文字は光の反対側に置く */
  [data-design='my-site'] .hero { position: relative; isolation: isolate; overflow: clip; min-block-size: 88svh; padding: 14svh 6vi; }
  [data-design='my-site'] .hero h1 { margin: 0; font: 500 clamp(2.2rem, 1.4rem + 3.4vi, 4.4rem) / 1.35 'Shippori Mincho', serif; text-wrap: balance; }
  [data-design='my-site'] .lede { max-inline-size: 26em; color: var(--muted); }
  [data-design='my-site'] .scene, [data-design='my-site'] .scene i { position: absolute; inset: 0; pointer-events: none; }
  [data-design='my-site'] .scene { z-index: -1; background: linear-gradient(var(--canvas) 20%, var(--sky) 70%); }

  /* 1 光とにじみ、2 海、3 海に伸びる光の道、4 手前の岬 */
  [data-design='my-site'] .scene i:nth-child(1) { background: radial-gradient(circle at 72% 58%, var(--sun) 4.2svh, var(--halo) 4.6svh, color-mix(in srgb, var(--halo) 30%, transparent) 20svh, transparent 46svh); }
  [data-design='my-site'] .scene i:nth-child(2) { inset-block-start: 70%; background: linear-gradient(color-mix(in srgb, var(--sea) 45%, var(--sky)), var(--sea)); }
  [data-design='my-site'] .scene i:nth-child(3) { inset-block-start: 70%; background: radial-gradient(ellipse 24% 130% at 72% 0, var(--sun), transparent); mask: var(--streaks) 0 0 / 600px 100% repeat-x; }
  [data-design='my-site'] .scene i:nth-child(4) { inset-block-start: 62%; background: linear-gradient(var(--hill), color-mix(in srgb, var(--hill) 70%, var(--sea))); clip-path: polygon(100% 0, 96% 3%, 93% 9%, 89% 11%, 86% 17%, 82% 19%, 80% 23%, 77% 24%, 100% 30%); }

  /* 一覧: 1件ずつ罫線で区切り、写真があるときだけ列を増やす */
  [data-design='my-site'] .card { display: grid; gap: 1.5rem; padding: 2rem 6vi; border-block-start: 1px solid var(--line); }
  [data-design='my-site'] .card:has(> img) { grid-template-columns: 1fr minmax(8rem, 16rem); }
  [data-design='my-site'] .card > img { order: 1; inline-size: 100%; aspect-ratio: 16 / 10; object-fit: cover; }

  @media (prefers-reduced-motion: no-preference) {
    [data-design='my-site'] .scene i:nth-child(3) { animation: my-site-glitter 24s linear infinite; }
    @keyframes my-site-glitter { to { mask-position: 600px 0; } }
  }
}
```

ここから題材に合わせ、輪郭を細かくし、質感と、もう1つの動くものを足します。
