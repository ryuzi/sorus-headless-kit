# SORUS ヘッドレス制作キット

SORUS で記事や固定ページを書き、読者が見るサイトを自分で作るためのキットです。SORUS が公開する JSON を読み込む Astro スターターと、SORUS が手元になくても試せるサンプルデータを用意しています。生成 AI と作る場合は、[ONE-SHOT.md](ONE-SHOT.md) を丸ごとコピーしてチャットに貼り付けてください。サイトの種類、雰囲気、フレームワーク、公開先を答えるところから始められます。

## 3分クイックスタート

### サンプルデータで起動する

Node.js と npm が使える環境で、このリポジトリを取得し、そのルートから実行します。

```sh
cd starter
npm ci
npm run dev
```

ブラウザで `http://localhost:4321/` を開きます。`SORUS_DATA_URL` が未設定なら `fixtures/sample-site/` を使います。接続先を設定済みでも、`SORUS_USE_FIXTURES=1` を設定すればサンプルに切り替えられます。

### 手元の SORUS や公開サイトにつなぐ

1. 手元の SORUS のサイト、公開サーバー、または SORUS の静的書き出しを配信するサイトの URL を用意します。その URL の `/api-data/site.json` を開き、最上位に `"schema": 1` があることを確かめます。静的サイトの場合は `api-data/` と画像・添付資料も一緒に配信します。 [ほかのサイトやアプリで記事を使う](https://sorus.app/guide-publish-headless)
2. `starter/.env.example` を `starter/.env` にコピーし、データ配信元のベース URL を設定します。`/api-data/` やファイル名は付けず、`SORUS_USE_FIXTURES=1` の設定があれば解除してください。

   ```dotenv
   SORUS_DATA_URL=https://data.example.com
   ```

3. `starter/` で `npm run dev` を起動し直し、記事や画像が差し替わったことを確認します。公開時は、デプロイ先のビルド環境にも `SORUS_DATA_URL` を設定し、`npm run build` でできる `starter/dist/` を配信します。ビルド環境から JSON を、読者のブラウザから画像・添付資料を取得できる URL を使ってください。

## SORUS 側の設定

### 読者向けの表示を外部サイトに任せる

SORUS のヘッドレス設定画面「ほかのサイトやアプリで使う」で、自作サイトの HTTP(S) URL を「読者が見るサイト」に保存します。静的サイトは次の書き出し・反映から、公開サーバーは設定をサーバーへ反映してから切り替わります。 [外部サイトに表示を任せる](https://sorus.app/external-display)

外部表示モードでは、SORUS の読者向け HTML やフィード、サイトマップの出力・配信が止まります。JSON、公開画像、添付資料、OGP 画像は引き続き使えます。ライブ配信で停止したルートは `404` を返すため、読者には自作サイトの URL を案内します。`SORUS_DATA_URL` には引き続き `/api-data/` を配信する側のベース URL を設定します。このモードは任意で、設定が空欄なら SORUS の公開ページと自作サイトを併用できます。

### Deploy Hook で公開後にビルドする

1. 外部サイトのホストでビルドを起動する Deploy Hook を用意し、公開 IP に解決できる HTTPS URL を SORUS の「公開したら知らせる URL」に設定します。URL は保管し、リポジトリやフロントエンドに含めないでください。公開サーバーを使う場合は、設定をそのサーバーにも反映します。
2. 保存後に「試しに送る」を使い、ホスト側で受信を確認します。この操作は PC から `event: "test"` を送ります。公開サーバーを使う場合は、公開内容を反映したときにもホストのビルド履歴を確かめます。

通常の通知は `Content-Type: application/json` の `POST` で、本文は `source: "sorus"`、`event: "site_updated"`、`sent_at`（UTC の RFC 3339）の3項目です。受信先は `2xx` を返します。静的サイトは内容が変わった反映と、設定済みの CDN キャッシュ削除の試行を終えてから通知します。公開サーバーは公開・更新・取り下げ、予約公開、サイト構成の反映などを、最後の変更から10秒待ってまとめて通知します。 [ヘッドレス CMS の公開契約](https://github.com/ryuzi/sorus/blob/main/docs/contracts/headless-cms.md#deploy-hook)

### デスクトップ版で下書きを見る

1. 同じ PC で `starter/` の `npm run dev` を起動します。
2. SORUS デスクトップ版のヘッドレス設定にある「確認に使うページ」に `http://localhost:4321/preview` を保存します。別のポートで起動した場合は、実際のポートに合わせてください。この設定はその PC に保存されます。
3. 記事または固定ページの編集画面で「公開デザインで確認」を押します。ブラウザが `/preview` を開き、編集途中の内容を表示します。

SORUS が `sorus_preview` クエリでループバックの `/_preview/<token>.json` を渡します。JSON の応答には CORS ヘッダーが付かないため、開発サーバーが URL を検証してからサーバー側で `GET` します。画像・添付資料は、そのプレビュー URL のオリジンを基準に読み込みます。トークンは発行から30分で失効し、期限切れの場合は編集画面から開き直せます。本番の静的ビルドでは `/preview` は検索除外付きの案内ページになります。

## 公開データの契約

公開データは静的書き出しとライブ配信で共通の `schema: 1` です。`/api-data/` 以下に `site.json`、`articles.json`、`articles/<slug>.json`、`pages.json`、`pages/<slug>.json` があります。詳細のスラッグは URL の1セグメントとしてエンコードします。

ライブ配信は `GET`、`HEAD`、登録 URL の事前確認 `OPTIONS` に対応し、JSON の `Content-Type` は `application/json; charset=utf-8` です。資格情報なしの CORS 用に `Access-Control-Allow-Origin: *`、検索除外用に `X-Robots-Tag: noindex` が付きます。通常の `200` 応答には弱い `ETag` と `Cache-Control: public, s-maxage=3600, stale-while-revalidate=60` が付きます。静的書き出しでは `_headers` に Content-Type、CORS、検索除外の規則が入り、配信時の適用やキャッシュはホスト側で決まります。

JSON の型、配信ヘッダー、通知、外部表示、下書きプレビューの正本は SORUS 本体の `docs/contracts/headless-cms.md` です。このキットと食い違う場合は、正本を優先してください。 [ヘッドレス CMS の公開契約](https://github.com/ryuzi/sorus/blob/main/docs/contracts/headless-cms.md)

## 構成

| ファイル・ディレクトリ | 役割 |
| :--- | :--- |
| `starter/` | Astro の静的サイトの作例。トップ、記事一覧・詳細、カテゴリ、固定ページ、日本語・英語の表示を実装 |
| `starter/src/lib/sorus-types.ts` | `schema: 1` の型定義 |
| `starter/src/lib/sorus-url.ts` | アセット URL・本文 HTML のパス解決とプレビュー URL の検証 |
| `starter/src/lib/sorus-tree.ts` | 固定ページの親子ツリーとフラットな URL（`/<slug>`、`/en/<slug>`） |
| `starter/src/lib/sorus-client.ts` | 公開データと下書きプレビュー JSON の取得 |
| `starter/src/pages/preview.astro` | デスクトップ版から開く下書きプレビュー |
| `fixtures/sample-site/` | サンプルの JSON、画像、添付資料 |
| `.env.example`、`starter/.env.example` | 接続先とフィクスチャの設定例 |
| [AGENTS.md](AGENTS.md) | リポジトリで作業する AI 向けのルール |
| [ONE-SHOT.md](ONE-SHOT.md) | 独自フロントエンドを作るために生成 AI へ貼る指示文 |

## コマンド

| コマンド | 実行場所 | 内容 |
| :--- | :--- | :--- |
| `npm run dev` | `starter/` | 開発サーバーを起動（既定ポート `4321`） |
| `npm run build` | `starter/` | `dist/` に静的サイトを出力 |
| `npm run preview` | `starter/` | ビルド済みの静的サイトをローカルで確認 |
| `npm run check` | `starter/` | `astro check` で Astro と TypeScript の型を検査 |
| `npm test` | `starter/` | データ取得、URL 解決、親子ツリーなどの単体テスト |
| `npm run verify:preview` | `starter/` | 下書きの描画と不正なプレビュー URL の拒否を自動確認 |
| `.navigator/verify.sh` | リポジトリのルート（Bash） | 必須ファイル、フィクスチャ、型、単体テスト、静的ビルド、下書きプレビューをまとめて確認 |

ライセンスは [MIT](LICENSE) です。
