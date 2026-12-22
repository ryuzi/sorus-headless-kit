# SORUS ヘッドレス制作キット

SORUS で書いた記事を使って、自分のデザインで読者向けサイトを作るキットです。<br>
7つの作例は、SORUS が手元になくてもサンプルデータで試せます。

```text
SORUS で公開
  ↓ データの置き場（https://data.example.com）
    ↓ 読者が見るサイト（https://example.com）
```

## やりたいことから始める（3つの入口）

### 1. まず見た目と動きを試す

[Node.js](https://nodejs.org/ja/download) 24 以上を入れ、ターミナルで実行します。[ZIP](https://github.com/ryuzi/sorus-headless-kit/archive/refs/heads/main.zip) を展開した場合は、そのフォルダで最後の1行だけ実行します。

```sh
git clone https://github.com/ryuzi/sorus-headless-kit.git
cd sorus-headless-kit
npm start
```

ブラウザが開き、山あいの湖を霧が流れます。明るい画面では朝日、暗い画面では満月が昇ります。 [ほかの作例も見る](#デザインを選ぶ7つの作例)

### 2. 生成 AI に独自サイトを作ってもらう

[ONE-SHOT.md](ONE-SHOT.md) の冒頭の短い依頼文をコピーして、普段使っている生成 AI のチャットに貼るだけで始められます。

### 3. 公開中の SORUS サイトにつなぐ

`starter/.env` がない場合だけ `starter/.env.example` をコピーして作ります。既存のファイルは上書きせず、次の2項目だけを追加・変更します。URL は自分の配信元に置き換えます。 [キットの取得手順](#1-まず見た目と動きを試す)

```dotenv
SORUS_DATA_URL=https://data.example.com
SORUS_USE_FIXTURES=0
```

配信元の `/api-data/site.json` をブラウザで開き、最上位に `"schema": 1` があることを確かめます。同じ PC で動く SORUS も使えます。`starter/` で初回だけ `npm ci` を実行し、`npm run dev` で起動します。起動中でも同じコマンドで切り替わります。画面の右下に配信元が出たら、自分の記事と画像を確認します。

## デザインを選ぶ（7つの作例）

左はトップの一部、右は記事一覧です。別のターミナルで `starter/` を開き、気になる作例の右のコマンドを実行すると表示が切り替わります。霞のトップでは霧と水面の動きを見られます。 [動くプレビューを開く](samples/kasumi/preview-motion.webp)

| [霞](samples/kasumi/)（既定） · アート・エッセイ・スタジオ | `npm run dev:kasumi` |
| :--- | :--- |
| <picture><source media="(prefers-reduced-motion: no-preference)" srcset="samples/kasumi/preview-motion.webp"><img src="samples/kasumi/preview-front.webp" width="420" alt="霞のトップ。霧が流れる山あいの湖"></picture> | <img src="samples/kasumi/preview-list.webp" width="420" alt="霞の記事一覧"> |

| [建築索引](samples/kenchiku/) · ブログ・個人サイト | `npm run dev:kenchiku` |
| :--- | :--- |
| <img src="samples/kenchiku/preview-front.webp" width="420" alt="建築索引のトップ"> | <img src="samples/kenchiku/preview-list.webp" width="420" alt="建築索引の記事一覧"> |

| [書斎](samples/shosai/) · 文芸・出版 | `npm run dev:shosai` |
| :--- | :--- |
| <img src="samples/shosai/preview-front.webp" width="420" alt="書斎のトップ"> | <img src="samples/shosai/preview-list.webp" width="420" alt="書斎の記事一覧"> |

| [新聞](samples/shinbun/) · メディア・ニュース | `npm run dev:shinbun` |
| :--- | :--- |
| <img src="samples/shinbun/preview-front.webp" width="420" alt="新聞のトップ"> | <img src="samples/shinbun/preview-list.webp" width="420" alt="新聞の記事一覧"> |

| [黒曜](samples/kuro/) · スタジオ・ポートフォリオ | `npm run dev:kuro` |
| :--- | :--- |
| <img src="samples/kuro/preview-front.webp" width="420" alt="黒曜のトップ"> | <img src="samples/kuro/preview-list.webp" width="420" alt="黒曜の記事一覧"> |

| [白壁画廊](samples/garou/) · 写真・作品集 | `npm run dev:garou` |
| :--- | :--- |
| <img src="samples/garou/preview-front.webp" width="420" alt="白壁画廊のトップ"> | <img src="samples/garou/preview-list.webp" width="420" alt="白壁画廊の記事一覧"> |

| [技術書](samples/tech-docs/) · 技術文書・ハンドブック | `npm run dev:tech-docs` |
| :--- | :--- |
| <img src="samples/tech-docs/preview-front.webp" width="420" alt="技術書のトップ"> | <img src="samples/tech-docs/preview-list.webp" width="420" alt="技術書の記事一覧"> |

記事0件・写真なしの `minimal-site` は `npm run dev:minimal` で試せます。作例も指定する場合は `npm run dev:kasumi -- --fixture minimal-site` のように実行します。

作例を継続して使うには、`starter/.env` に `SORUS_SAMPLE=shosai` のように設定します。公開先のビルドにも同じ値を設定します。`SORUS_SAMPLE` が未設定か空なら `kasumi` が選ばれます。見た目を変えるときは、作例を複製して書き換えます。 [作例を複製する手順](ONE-SHOT.md#4-生成する)

開発サーバーは、`SORUS_DATA_URL` が未設定ならサンプルを表示します。配信元を設定済みの場合は `SORUS_USE_FIXTURES=1` でサンプルに切り替えられます。静的サイトを作る `npm run build` には、配信元か `SORUS_USE_FIXTURES=1` の指定が必要です。

## どのドキュメントを開けばいいか

| ドキュメント | 開くとき |
| :--- | :--- |
| [ONE-SHOT.md](ONE-SHOT.md) | 生成 AI に独自サイトの制作を頼む |
| [CSS-CRAFT.md](CSS-CRAFT.md) | 扉に動く風景を描く、スクロールやページ切り替えの動きを作る |
| [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) | 組版・配色・CSS の構成を確認し、画面を検証する |
| [AGENTS.md](AGENTS.md) | このリポジトリで作業するときのルールを確認する |

## 本番公開

### 1. データの置き場を用意する

SORUS の公開サーバーを使うか、静的書き出しの `api-data/`、画像、添付資料をまとめて配信します。読者のブラウザは画像と添付資料をこの配信元から読み込みます。`https://data.example.com/api-data/site.json` が HTTP `200` を返し、最上位に `"schema": 1` があることを確認します。 [ほかのサイトやアプリで記事を使う](https://sorus.app/guide-publish-headless)

### 2. 読者向けサイトをビルドして公開する

Cloudflare Workers Builds または Pages に Git リポジトリを接続し、次の値でビルドします。

| 設定欄 | 入力例 |
| :--- | :--- |
| Root directory | `starter`。リポジトリに同階層の `samples/` と `fixtures/` を含めてください |
| Build command | `npm run build` |
| Build variables（ビルド時の環境変数） | `SORUS_DATA_URL=https://data.example.com`、`SORUS_USE_FIXTURES=0`、`SORUS_SAMPLE=kasumi`（選んだ作例のスラッグ）、`NODE_VERSION=24` |
| Pages の Build output directory | `dist` |
| Workers Builds の Deploy command | `npx wrangler deploy`（下の `starter/wrangler.jsonc` を使う） |

Workers Builds を使う場合は、次の内容で `starter/wrangler.jsonc` を作ってコミットします。`name` は Worker 名に、`compatibility_date` は利用する日付に置き換えてください。

```jsonc
{
  "name": "sorus-reader-site",
  "compatibility_date": "2026-12-21",
  "previews": {},
  "assets": {
    "directory": "./dist"
  }
}
```

`npx wrangler preview` には `previews` が必要です。プレビュー専用の設定がなければ空のオブジェクトで構いません。 [Worker Previews の設定](https://developers.cloudflare.com/workers/previews/configuration/)

- 公開先に `https://example.com` を割り当てます。 [Workers での Astro 静的サイト公開](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/)・[Pages のビルド設定](https://developers.cloudflare.com/pages/configuration/build-configuration/)
- SORUS の公開に合わせて再ビルドする場合は、ホストで本番ブランチ用の Deploy Hook を作成し、発行された HTTPS URL を控えます。 [Workers の Deploy Hooks](https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks/)・[Pages の Deploy Hooks](https://developers.cloudflare.com/pages/configuration/deploy-hooks/)

### 3. SORUS の管理画面に入力する

上部メニューの「設定」から「基本設定」、「公開」から「ほかのサイトやアプリで使う」を開きます。

| 管理画面の入力欄 | 入力例 | 確認すること |
| :--- | :--- | :--- |
| 基本設定 → サイト名 | `example.com` | 読者向けのサイト名。スターターのヘッダーとページタイトルに表示 |
| 基本設定 → 公開サイトURL | **`https://data.example.com`** | データを置く URL。外部表示中も同じ URL を使う |
| ほかのサイトやアプリで使う → 公開したら知らせる URL | ホストが発行した Deploy Hook URL | 「試しに送る」でホストのビルドが始まることを確認して「保存」。保存後は URL が画面に表示されない |
| 表示をすべて自分のサイトに任せる → 読者が見るサイト | **`https://example.com`** | 任意。入力すると外部表示モードが有効になる。SORUS の公開ページと併用するなら空欄 |
| 表示をすべて自分のサイトに任せる → 確認に使うページ | **`http://localhost:4321/preview`** | 任意。この PC の開発サーバーの URL 専用。使わない場合は空欄 |

公開サーバー連携では「公開サーバーへ反映する」を押します。静的サイトの外部表示は、次回の書き出し・反映で切り替わります。 [外部サイトに表示を任せる](https://sorus.app/external-display)・[Deploy Hook の契約](https://github.com/ryuzi/sorus/blob/main/docs/contracts/headless-cms.md#deploy-hook)

### 4. 公開後に3点を確認する

- [ ] 外部表示モードを有効にした場合、データ側のトップ `https://data.example.com/` で SORUS のページが表示されない。ライブ配信では `404`、静的書き出しではトップの HTML が出力されず、HTTP ステータスはホストの設定による。
- [ ] `https://data.example.com/api-data/site.json` が HTTP `200` と最上位の `"schema": 1` を返す。
- [ ] Deploy Hook を設定した場合、SORUS で記事を公開して反映するとビルドが起動し、読者向けサイト `https://example.com/` に記事と画像が表示される。

**元に戻すとき**

1. 「読者が見るサイト」を空欄にして保存します。
2. 公開サーバーへ設定を反映するか、静的サイトを書き出して反映します。
3. 通知も止めるなら「公開したら知らせる URL」を空欄にし、「保存した URL を消す」にチェックして保存します。公開サーバー連携では設定を再度反映します。

### デスクトップ版で下書きを確認する

1. SORUS と同じ PC で `starter/` の `npm run dev` を起動します。
2. 「確認に使うページ」に `http://localhost:4321/preview` を保存します。開発サーバーが別のポートを使っている場合は、そのポートを指定します。
3. 記事または固定ページの編集画面で「公開デザインで確認」を押します。

本番サイトの `/preview` には `noindex` 付きの案内が表示されます。下書きの確認には同じ PC の開発サーバーを使います。

## 困ったとき

| 起きること | 次にすること |
| :--- | :--- |
| `npm run dev` が `Cannot find module` などで起動しない | `starter/` で `npm ci` を実行してから、もう一度起動します。`node -v` が `v24` 以上かも確かめます |
| `Unknown SORUS_SAMPLE` と出る | `SORUS_SAMPLE` を `samples/` にあるフォルダーの名前にします |
| `npm run build` が取得先の指定がないと言って止まる | `starter/.env` か公開先のビルド時の環境変数に、`SORUS_DATA_URL`（自分のサイト）か `SORUS_USE_FIXTURES=1`（サンプル）を設定します |
| データの取得が `HTTP 404` などで失敗する | `SORUS_DATA_URL` は `/api-data/` の手前までです。`<URL>/api-data/site.json` をブラウザで開いて確かめます |
| 画面がサンプルのまま変わらない | `SORUS_DATA_URL` に配信元を設定して `SORUS_USE_FIXTURES=0` にし、`npm run dev` で起動し直します |
| 動きが見えない（静止している） | 「動きを減らす」（`prefers-reduced-motion: reduce`）が有効な間は、装飾の動きが自動で止まります。動きを試すときは OS の設定（Windows の「アニメーション効果」など）や、ブラウザの開発者ツールでのエミュレーションを確認します |

## 新しい作例を足すとき

登録は `samples/<slug>/` に `sample.json`（フォルダー名と同じ `slug`、`name`、`category`、`summary`、任意の `fontsUrl` と `iconUrl`）、`style.css`、`README.md` を置くだけです。起動時にフォルダー名順で読み込みます。共通のセクション登場演出を使わない場合は `"sectionReveal": false` を指定します。

プレビュー撮影には `"capture": { "scheme": "light" }` のように `light` または `dark` を指定します。トップでは `capture.focus` に CSS セレクタを指定すると、対象が画面上端から `capture.offset` ピクセル（既定は 115）に来るようにスクロールします。`capture.width` は撮影幅（既定は 960）で、保存時に 960 × 768 に揃えます。作例の追加・削除後に `starter/` で `npm run sync:samples` を実行すると、起動用の短縮コマンドと両方の `.env.example` の一覧も更新できます。

- [ ] `starter/` で `npm run dev -- --sample <slug>` と `npm run dev -- --sample <slug> --fixture minimal-site` を実行し、通常と記事0件の表示を確認する。
- [ ] ギャラリーに載せるときは、実ブラウザでトップと記事一覧を撮影し、作例フォルダに `preview-front.webp` と `preview-list.webp` を置く。このページのギャラリーと作例の README に画像を掲載する。

## 公開データの契約

静的書き出しとライブ配信は共通の `schema: 1` です。

| URL | 内容 |
| :--- | :--- |
| `/api-data/site.json` | サイトの設定・構成 |
| `/api-data/articles.json` | 公開記事の一覧 |
| `/api-data/articles/<slug>.json` | 公開記事の詳細 |
| `/api-data/pages.json` | 公開固定ページの一覧 |
| `/api-data/pages/<slug>.json` | 公開固定ページの詳細 |

詳細 URL のスラッグは1セグメントとしてエンコードします。JSON の型、配信ヘッダー、Deploy Hook、外部表示、下書きプレビューの仕様は SORUS 本体の正本を参照してください。 [ヘッドレス CMS の公開契約](https://github.com/ryuzi/sorus/blob/main/docs/contracts/headless-cms.md)

## 構成

| ファイル・ディレクトリ | 役割 |
| :--- | :--- |
| `starter/` | Astro の静的サイトの作例。トップ、記事一覧・詳細、カテゴリ、固定ページ、日本語・英語の表示を実装 |
| `starter/src/lib/sorus-types.ts` | `schema: 1` の型定義 |
| `starter/src/lib/sorus-url.ts` | アセット URL・本文 HTML のパス解決とプレビュー URL の検証 |
| `starter/src/lib/sorus-tree.ts` | 固定ページの親子ツリーとフラットな URL（`/<slug>`、`/en/<slug>`） |
| `starter/src/lib/sorus-client.ts` | 公開データと下書きプレビュー JSON の取得 |
| `starter/src/lib/sorus-design.ts` | サンプルの選択とメタデータの取得 |
| `starter/src/styles/` | 共通 CSS |
| [`samples/`](samples/) | 7つの作例。各 `<slug>/` に `sample.json`、`style.css`、`README.md`、トップと記事一覧の WebP プレビュー |
| `starter/src/pages/preview.astro` | デスクトップ版から開く下書きプレビュー |
| `fixtures/sample-site/` | 日本語5記事と英語1記事を収録した公開 JSON、画像、添付資料 |
| `fixtures/minimal-site/` | 記事0件・写真なしの表示を確認するサンプル |
| `.env.example`、`starter/.env.example` | 接続先、フィクスチャ、サンプルの設定例 |
| `tools/visual-audit.mjs` | 配色、モーション、サンプル別のビルドを確認する監査スクリプト |

## コマンド

| コマンド | 実行場所 | 内容 |
| :--- | :--- | :--- |
| `npm run dev` | `starter/` | 開発サーバーを起動（[http://localhost:4321/](http://localhost:4321/)、`-- --sample kuro --port 4322` で作例・ポートを指定） |
| `npm run dev:kenchiku`、`npm run dev:shosai`、`npm run dev:shinbun` | `starter/` | 建築索引、書斎、新聞のいずれかで起動 |
| `npm run dev:kuro`、`npm run dev:garou`、`npm run dev:tech-docs` | `starter/` | 黒曜、白壁画廊、技術書のいずれかで起動 |
| `npm run dev:kasumi` | `starter/` | 霞で起動 |
| `npm run dev:minimal` | `starter/` | 記事0件・写真なしのサンプルで開発サーバーを起動 |
| `npm run build` | `starter/` | `dist/` に静的サイトを出力 |
| `npm run preview` | `starter/` | ビルド済みの静的サイトをローカルで確認 |
| `npm run check` | `starter/` | `astro check` で Astro と TypeScript の型を検査 |
| `npm test` | `starter/` | データ取得、URL 解決、親子ツリーなどの単体テスト |
| `npm run verify:preview` | `starter/` | 下書きの描画と不正なプレビュー URL の拒否を自動確認 |
| `npm run audit:design` | `starter/` | カタログ、配色、CSS レイヤー、モーションガードを検査し、7作例 × 2フィクスチャの全14組をビルド |
| `node tools/visual-audit.mjs` | リポジトリのルート | 同じデザイン監査をルートから実行 |
| `.navigator/verify.sh` | リポジトリのルート（Bash） | 必須ファイル、フィクスチャ、型、単体テスト、静的ビルド、下書きプレビューをまとめて確認 |

監査には Chrome が必要です。Edge の場合は環境変数 `BROWSER_CHANNEL` を `msedge` にします。

### プレビューの再撮影

ルートから実行します。

```sh
npm --prefix starter install --no-save sharp@0.35.6
node tools/visual-audit.mjs --previews --sample <slug>
```

`--sample` を省くと、すべての作例を撮り直します。

ライセンスは [MIT](LICENSE) です。
