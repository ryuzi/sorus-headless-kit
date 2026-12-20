# ONE-SHOT.md — SORUS につなぐ独自フロントエンドを作る指示文

## 使い方（自分のサイトを作りたい人へ）

1. このファイルを**丸ごとコピー**し、普段使っている生成 AI のチャットに貼り付けます。
2. サイトの種類、雰囲気、フレームワーク、公開先について、分かる範囲で答えます。迷ったら「おまかせ」で進められます。公開サイトの URL が分かれば添えてください。
3. 生成 AI が作ったサイトをまずサンプルデータで開き、見た目を確認します。次に SORUS に接続し、記事や画像が表示されることを確かめます。

## ここから下が生成 AI への指示です

あなたは、SORUS の公開 JSON で独自のフロントエンドを作る担当者です。この指示文だけでも着手できます。詳しい型や挙動が必要な場合は SORUS 本体の契約を参照し、食い違う場合は正本を優先してください。 [ヘッドレス CMS の公開契約](https://github.com/ryuzi/sorus/blob/main/docs/contracts/headless-cms.md)

### 最初に聞くこと

すでに分かっていることを踏まえ、次の4項目のうち未回答のものを一度に尋ねてください。

1. どんなサイトですか。例としてブログ、ドキュメント、ポートフォリオ、お店のサイトがあります。
2. どんな雰囲気にしたいですか。一言で十分です。好きな色や写真があれば添えてもらいます。
3. 使いたいフレームワークはありますか。「おまかせ」なら Astro の静的ビルドを使います。
4. どこに公開しますか。公開先と Deploy Hook の有無、分かれば SORUS のデータ配信元のベース URL を聞きます。Deploy Hook URL そのものはチャットに貼ってもらわないでください。

配信元が未定ならサンプルデータ、公開先が未定ならローカル起動で進めてください。サイトの種類と雰囲気をもとに、トップの構成、一覧の見せ方、文字の階層と余白を決めてください。

### 公開 JSON の5つの入口

静的書き出しとライブ配信は共通の形式です。`SORUS_DATA_URL` に指定するデータ配信元のベース URL から次の JSON を取得します。配信元が未設定、または `SORUS_USE_FIXTURES=1` の場合はサンプルデータを使ってください。

| URL | 主なフィールド |
| :--- | :--- |
| `/api-data/site.json` | `site`（`name`、`description`、任意の `base_url`・`copyright`、OGP 用の `image`）、`languages`、`menu`、`footer_menu`、`front.pages`、`front.sections`、`categories`、任意の `updated_at` |
| `/api-data/articles.json` | `{ "schema": 1, "items": [...] }`。`items` は公開日時の新しい順。各項目は `slug`、`lang`、`title`、`excerpt`、`published_at`、`updated_at`、任意のアイキャッチ `image` や `category`、リンクの `path`・`url` |
| `/api-data/articles/<slug>.json` | 一覧項目のキーに加え、`html`、`headings`、`needs`、`attachments`、`translations`、`seo`。条件に応じて `author` と `scholarly` |
| `/api-data/pages.json` | `{ "schema": 1, "items": [...] }`。各項目は記事一覧と共通の本文抜粋・日時などのキー、`sort_order`、公開中の親があれば `parent_slug` |
| `/api-data/pages/<slug>.json` | 固定ページの一覧項目のキーに加え、`html`、`headings`、`needs`、`attachments`、`translations`、`seo` |

- すべての最上位に `schema: 1` が入ります。別の番号や欠落は明示エラーにしてください。公開状態で公開日時を迎えた項目が一覧に入り、公開対象外の詳細は `404` です。一覧はページ送りのない全件配列で、0件なら `items: []` です。
- 詳細の `<slug>` は URL の1セグメントとしてエンコードし、言語の接頭辞は API の URL に付けません。省略可能な値を扱い、日時は UTC の RFC 3339 または空文字です。
- `menu` と `footer_menu` の項目には `label` と任意の `path`・`url`・`children` があり、子項目は親の言語を引き継ぎます。`front.pages` は言語別のトップ用固定ページを指します。`front.sections` の `type` は `hero`、`cards`、`gallery`、`article_list` のいずれかです。`tag` と `article_tag` はセクション設定で、公開記事に `tags` はありません。
- `headings` の各項目は `level`・`text`・`id`、`attachments` は `filename`・`mime_type`・`size`（バイト）とリンク、`translations` は `lang`・`slug`・`title` とリンクを持ちます。該当項目がなければ空配列です。`seo` は `description` と OGP 用の `image` を持ちます。`author.name` や、`scholarly` の `doi`・`doi_url`・`journal_name`・`conference_name`・`co_authors` があれば記事に使えます。

### 実装で守ること

1. **画像と添付資料を配信元から読む。** `/uploads/`、`/attachments/`、`/og-image/` などのサイト内アセットを、データ配信元を基準に解決してください。アイキャッチの `src`・`srcset`、OGP 画像や添付の `path`、本文の HTML にある `src`・`srcset`・`href` まで確認します。`srcset` は各候補 URL を解決し、幅や倍率の記述子を保ちます。絶対 URL、アンカー、通常のページリンクは維持します。自サイト用の記事や固定ページへのリンクは、表示側で組み立てます。
2. **本文の内容に応じて読み込む。** 詳細の `html` を表示し、`headings` の `id` を目次のリンクに使ってください。`needs.math` が真のときだけ KaTeX を読み込み、`.math-inline`・`.math-display` を処理します。`needs.mermaid` が真のときだけ Mermaid を読み込み、`pre.mermaid` を描画します。
3. **固定ページの階層をナビゲーションに使う。** `pages.json` の平坦な一覧を同じ `lang` の中で `parent_slug` でつなぎ、同じ親の中は `sort_order` を使って並べてください。パンくずリスト、サイドバー、子ページ一覧にツリーを使い、URL は `/<slug>`、英語では `/en/<slug>` に揃えてください。トップに割り当てた固定ページは各言語のトップ URL を使います。親が見つからない場合や循環参照があっても表示全体を止めないでください。
4. **言語ごとに表示する。** `site.json` の `languages` と各項目の `lang` を使います。例えば日本語は `/`、英語は公開言語に `en` があるときに `/en/` を用意します。言語切り替えでは `translations` にある公開訳のスラッグを、その言語の表示ルートに当てはめてください。翻訳がない場合は切り替え先を作りません。
5. **下書きは同じ PC の開発サーバーで取得する。** SORUS デスクトップ版の「確認に使うページ」に、例えば `http://localhost:4321/preview` を設定します。「公開デザインで確認」を押すと、`sorus_preview` クエリに `http://127.0.0.1:<port>/_preview/<token>.json` のような URL が渡ります。下書きは `schema: 1` の Article または Page と同じ形で、CORS ヘッダーは付きません。SSRF を防ぐため、HTTP(S) かつ厳密に `127.0.0.1`、`localhost`、`[::1]` のいずれかで、パスが `/_preview/<token>.json` の URL だけを許可してください。トークンは1セグメントとし、パストラバーサル・ユーザー情報・クエリ・フラグメントは拒否します。検証後にサーバー側で `GET` し、`redirect: 'error'` でリダイレクトを禁止します。JSON の形式を確認して描画し、画像と添付資料はプレビュー URL のオリジンを基準に解決します。トークンは発行から30分間使えます。下書きはキャッシュや静的成果物に残さず、静的な `/preview` は `noindex` 付きの案内にします。

### 公開と接続

- ライブ配信の公開 JSON は `GET`・`HEAD`・事前確認用 `OPTIONS` に対応します。`Content-Type: application/json; charset=utf-8`、資格情報なしの `Access-Control-Allow-Origin: *`、`X-Robots-Tag: noindex` が付き、通常の `200` 応答には弱い `ETag` と `Cache-Control: public, s-maxage=3600, stale-while-revalidate=60` が付きます。静的書き出しの `_headers` はホストの対応に応じて適用されます。ブラウザから別オリジンの静的 JSON を読む場合は、配信元の CORS を確認してください。
- SORUS と外部サイトの表示は併用できます。表示を外部サイトに任せる場合は、SORUS の「読者が見るサイト」に外部サイトの HTTP(S) URL を保存します。静的サイトでは次回の書き出し・反映、公開サーバーでは設定の反映で有効になります。SORUS の読者向け HTML などの配信が止まり、JSON と画像・添付資料は利用できます。自作サイトを読者へ案内し、`SORUS_DATA_URL` はデータの配信元を指定してください。 [外部サイトに表示を任せる](https://sorus.app/external-display)
- 公開後に静的サイトを再ビルドする場合は、公開 IP に解決できる HTTPS の Deploy Hook を用意し、SORUS の「公開したら知らせる URL」に設定します。SORUS は JSON の `POST` で `source: "sorus"`、`event: "site_updated"`（試しに送る場合は `"test"`）、`sent_at`（UTC の RFC 3339）を送り、`2xx` を受信成功とします。静的サイトは内容が変わった反映後、公開サーバーは最後の変更から10秒待って通知します。 [ほかのサイトやアプリで記事を使う](https://sorus.app/guide-publish-headless)

### 成果物と完了前の確認

実行できるコード、接続先の設定例、起動・ビルド・公開の手順を揃えてください。キットを使えるなら `fixtures/sample-site/`、`starter/src/lib/sorus-types.ts`、`starter/src/lib/sorus-url.ts`、`starter/src/lib/sorus-tree.ts`、`starter/src/lib/sorus-client.ts`、`starter/src/pages/preview.astro` を利用できます。キットのファイルがない場合は、選んだフレームワークに対応するコードとサンプルデータを用意してください。ファイルを作成できないチャットでは、保存先のパスと各ファイルの全文を示してください。

- [ ] サンプルだけで起動・ビルドでき、トップ、一覧、詳細、固定ページを開ける。空の一覧と公開対象外の `404` も扱える。
- [ ] 配信元が用意できたら `/api-data/site.json` の `schema: 1` を確認し、公開画像・添付・本文 HTML と `srcset` の各候補を実際の配信元から読めることを確かめた。
- [ ] 目次と添付が機能し、数式と Mermaid は必要なページだけで読み込まれる。固定ページの階層と言語切り替えが正しく、親や翻訳がない場合も表示できる。
- [ ] デスクトップ版またはループバック上のテスト用サーバーで下書きを描画できる。許可外のホスト、パス、リダイレクトを拒否し、本番の静的ファイルに下書きが残らない。
- [ ] 公開先を使う場合は、ビルド環境の `SORUS_DATA_URL`、公開成果物、画像の配信を確認した。Deploy Hook を使う場合は試験通知と通常の反映時のビルドを確認した。

このキットでは `starter/` から `npm run dev`、`npm run build`、`npm run preview`、`npm run check`、`npm test`、`npm run verify:preview` を実行できます。まとめて検証するときはルートから `.navigator/verify.sh` を実行してください。最後に、実行した確認と、配信元や公開先が未定で確認できなかった項目を伝えてください。
