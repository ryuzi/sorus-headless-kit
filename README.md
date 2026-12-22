# SORUS ヘッドレス制作キット

SORUS で記事を書き、公開データを使って読者向けのサイトを作るキットです。Astro の作例はサンプルデータだけでも動きます。

**生成 AI と独自サイトを作るなら**、[ONE-SHOT.md](ONE-SHOT.md) を丸ごとコピーしてチャットに貼り付けるだけで始められます。動きと光の作り方は、純 CSS の手引き [CSS-CRAFT.md](CSS-CRAFT.md) にまとめています。

```text
SORUS で記事・固定ページを公開
  ↓
データの置き場（https://data.example.com）
  ↓ JSON を読み込んでページを生成
読者が見るサイト（https://example.com）
```

画像と添付資料は、読者のブラウザがデータの置き場から読み込みます。

## 3分クイックスタート

### キットを取得する

[Node.js](https://nodejs.org/ja/download) 24 以上（npm は同梱）を入れてから、このリポジトリを取得します。

```sh
git clone https://github.com/ryuzi/sorus-headless-kit.git
cd sorus-headless-kit
```

Git がない場合は、[ZIP](https://github.com/ryuzi/sorus-headless-kit/archive/refs/heads/main.zip) をダウンロードして展開し、そのフォルダを開きます。

### サンプルデータで起動する

このリポジトリのルートで実行します。

```sh
cd starter
npm ci
npm run dev
```

ブラウザで [http://localhost:4321/](http://localhost:4321/) を開きます。開発サーバーは、`SORUS_DATA_URL` が未設定ならサンプルを表示します。接続先を設定済みの場合は `SORUS_USE_FIXTURES=1` でサンプルに切り替えられます。

静的サイトを出力する `npm run build` は、サンプルと自分のサイトのどちらを公開するかの指定が必要です。サンプルを出力するときは `starter/.env` に `SORUS_USE_FIXTURES=1` を書きます。

### 公開中の SORUS サイトにつなぐ

1. データ配信元の `/api-data/site.json` を開き、最上位に `"schema": 1` があることを確認します。同じ PC で動いている SORUS にも接続できます。
2. [starter/.env.example](starter/.env.example) を `starter/.env` にコピーし、配信元のベース URL を設定します。URL は `/api-data/` の手前までです。

   ```dotenv
   SORUS_DATA_URL=https://data.example.com
   SORUS_USE_FIXTURES=0
   ```

3. `starter/` で `npm run dev` を起動し直し、記事と画像が切り替わることを確認します。

## デザインを選ぶ（6つの作例）

ダークモードで撮影したトップと記事一覧を見比べて、作りたいサイトに近い作例を選べます。開発サーバーを起動中なら停止し、`starter/` で選んだコマンドを1行実行します。Windows、macOS、Linux で同じコマンドを使えます。

| 作例 | 向いているサイト | 特徴と起動コマンド | トップ | 記事一覧 |
| :--- | :--- | :--- | :--- | :--- |
| [建築索引](samples/kenchiku/)（既定） | ブログ・個人サイト | 石材色と墨、1px の水平罫で組む索引<br>`npm run dev:kenchiku` | <img src="samples/kenchiku/preview-front.webp" width="200" alt="建築索引のトップ"> | <img src="samples/kenchiku/preview-list.webp" width="200" alt="建築索引の記事一覧"> |
| [書斎](samples/shosai/) | 文芸・出版 | 和紙の紙目、明朝体、二重罫で組む文芸誌<br>`npm run dev:shosai` | <img src="samples/shosai/preview-front.webp" width="200" alt="書斎のトップ"> | <img src="samples/shosai/preview-list.webp" width="200" alt="書斎の記事一覧"> |
| [新聞](samples/shinbun/) | メディア・ニュース | 新聞紙色とバーガンディ、主記事と短報を組む非対称の紙面<br>`npm run dev:shinbun` | <img src="samples/shinbun/preview-front.webp" width="200" alt="新聞のトップ"> | <img src="samples/shinbun/preview-list.webp" width="200" alt="新聞の記事一覧"> |
| [黒曜](samples/kuro/) | スタジオ・ポートフォリオ | 黒曜石と翡翠色、写真と読書進捗のスクロール演出<br>`npm run dev:kuro` | <img src="samples/kuro/preview-front.webp" width="200" alt="黒曜のトップ"> | <img src="samples/kuro/preview-list.webp" width="200" alt="黒曜の記事一覧"> |
| [白壁画廊](samples/garou/) | 写真・作品集 | 白壁を思わせる余白とマット額装、作品番号<br>`npm run dev:garou` | <img src="samples/garou/preview-front.webp" width="200" alt="白壁画廊のトップ"> | <img src="samples/garou/preview-list.webp" width="200" alt="白壁画廊の記事一覧"> |
| [技術書](samples/tech-docs/) | 技術文書・ハンドブック | 仕様書のような索引、ティールの罫線と等幅書体<br>`npm run dev:tech-docs` | <img src="samples/tech-docs/preview-front.webp" width="200" alt="技術書のトップ"> | <img src="samples/tech-docs/preview-list.webp" width="200" alt="技術書の記事一覧"> |

記事0件・写真なしのサンプルは `npm run dev:minimal` で試せます。起動後は [http://localhost:4321/](http://localhost:4321/) を開きます。

6作例の動きは、すべて JavaScript なしの純 CSS です。開幕の演出、`:has()` のスポットライト、スクロール連動の奥行き、`@property` の光、ページ遷移の画像モーフを、コピーできるスニペットと「どの作例で見られるか」の対応表で説明しています。 [CSS-CRAFT.md](CSS-CRAFT.md)

作例を継続して使うには、`starter/.env` に `SORUS_SAMPLE=shosai` のように設定します。Cloudflare Workers Builds や Pages で公開するときは、ホストのビルド時の環境変数にも設定します。`SORUS_SAMPLE` が未設定なら `kenchiku` になります。自分の好みに合わせるには、選んだ作例の `samples/<スラッグ>/style.css` を書き換えます。 [デザインシステム](DESIGN-SYSTEM.md)

## 本番公開

### 1. データの置き場を用意する

SORUS の公開サーバーを使うか、静的書き出しの `api-data/`、画像、添付資料をまとめて配信します。`https://data.example.com/api-data/site.json` が HTTP `200` を返し、最上位に `"schema": 1` があることを確認します。 [ほかのサイトやアプリで記事を使う](https://sorus.app/guide-publish-headless)

### 2. 読者向けサイトをビルドして公開する

Cloudflare Workers Builds または Pages に Git リポジトリを接続し、次の値でビルドします。

| 設定欄 | 入力例 |
| :--- | :--- |
| Root directory | `starter`。リポジトリに同階層の `samples/` と `fixtures/` を含めてください |
| Build command | `npm run build` |
| Build variables（ビルド時の環境変数） | `SORUS_DATA_URL=https://data.example.com`、`SORUS_USE_FIXTURES=0`、`SORUS_SAMPLE=kenchiku`（選んだ作例のスラッグ）、`NODE_VERSION=24` |
| Pages の Build output directory | `dist` |
| Workers Builds の Deploy command | `npx wrangler deploy`（下の `starter/wrangler.jsonc` を使う） |

Workers Builds を使う場合は、次の内容で `starter/wrangler.jsonc` を作ってコミットします。`name` は Worker 名に、`compatibility_date` は利用する日付に置き換えてください。

```jsonc
{
  "name": "sorus-reader-site",
  "compatibility_date": "2026-12-21",
  "assets": {
    "directory": "./dist"
  }
}
```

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
| `Unknown SORUS_SAMPLE` と出る | `SORUS_SAMPLE` を `kenchiku`、`shosai`、`shinbun`、`kuro`、`garou`、`tech-docs` のいずれかにします |
| `npm run build` が取得先の指定がないと言って止まる | `starter/.env` か公開先のビルド時の環境変数に、`SORUS_DATA_URL`（自分のサイト）か `SORUS_USE_FIXTURES=1`（サンプル）を設定します |
| データの取得が `HTTP 404` などで失敗する | `SORUS_DATA_URL` は `/api-data/` の手前までです。`<URL>/api-data/site.json` をブラウザで開いて確かめます |
| 画面がサンプルのまま変わらない | `SORUS_USE_FIXTURES=0` にして、開発サーバーを起動し直します |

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
| [`samples/`](samples/) | 6つの作例。各 `<slug>/` に `sample.json`、`style.css`、`README.md`、トップと記事一覧の WebP プレビュー |
| `starter/src/pages/preview.astro` | デスクトップ版から開く下書きプレビュー |
| `fixtures/sample-site/` | 日本語5記事と英語1記事を収録した公開 JSON、画像、添付資料 |
| `fixtures/minimal-site/` | 記事0件・写真なしの表示を確認するサンプル |
| `.env.example`、`starter/.env.example` | 接続先、フィクスチャ、サンプルの設定例 |
| `tools/visual-audit.mjs` | 配色、モーション、サンプル別のビルドを確認する監査スクリプト |
| [AGENTS.md](AGENTS.md) | リポジトリで作業する AI 向けのルール |
| [ONE-SHOT.md](ONE-SHOT.md) | 独自フロントエンドを作るために生成 AI へ貼る指示文 |
| [CSS-CRAFT.md](CSS-CRAFT.md) | 純 CSS の動き・光・奥行きの手引き。開幕、スクロール連動、`:has()`、`@property`、View Transitions のレシピ |
| [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) | サンプルの組版、CSS の設計方針、ブラウザでの確認項目 |

## コマンド

| コマンド | 実行場所 | 内容 |
| :--- | :--- | :--- |
| `npm run dev` | `starter/` | 開発サーバーを起動（既定ポート `4321`） |
| `npm run dev:kenchiku`、`npm run dev:shosai`、`npm run dev:shinbun` | `starter/` | 建築索引、書斎、新聞のいずれかで起動 |
| `npm run dev:kuro`、`npm run dev:garou`、`npm run dev:tech-docs` | `starter/` | 黒曜、白壁画廊、技術書のいずれかで起動 |
| `npm run dev:minimal` | `starter/` | 記事0件・写真なしのサンプルで開発サーバーを起動 |
| `npm run build` | `starter/` | `dist/` に静的サイトを出力 |
| `npm run preview` | `starter/` | ビルド済みの静的サイトをローカルで確認 |
| `npm run check` | `starter/` | `astro check` で Astro と TypeScript の型を検査 |
| `npm test` | `starter/` | データ取得、URL 解決、親子ツリーなどの単体テスト |
| `npm run verify:preview` | `starter/` | 下書きの描画と不正なプレビュー URL の拒否を自動確認 |
| `npm run audit:design` | `starter/` | カタログ、配色、CSS レイヤー、モーションガードを検査し、6作例 × 2フィクスチャの全12組をビルド |
| `node tools/visual-audit.mjs` | リポジトリのルート | 同じデザイン監査をルートから実行 |
| `.navigator/verify.sh` | リポジトリのルート（Bash） | 必須ファイル、フィクスチャ、型、単体テスト、静的ビルド、下書きプレビューをまとめて確認 |

ライセンスは [MIT](LICENSE) です。
