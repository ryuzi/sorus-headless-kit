# 自分の記事につないで公開する

URL を2つ使います。どちらも例なので、自分のものに読み替えてください。

```text
SORUS で公開
  ↓ データの置き場    https://data.example.com
  ↓ 読者が見るサイト  https://example.com
```

## 1. データの置き場を用意する

SORUS の公開サーバーを使うか、静的書き出しの `api-data/`、画像、添付資料をまとめて配信します。読者のブラウザも、画像と添付資料をここから読み込みます。 [ほかのサイトやアプリで記事を使う](https://sorus.app/guide-publish-headless)

`https://data.example.com/api-data/site.json` をブラウザで開き、最初のほうに `"schema": 1` があれば準備完了です。

## 2. 手元で自分の記事を表示する

`starter/.env.example` をコピーして、`starter/.env` を作ります。すでに `.env` があるときは、コピーせずに中身だけを変えます。

```sh
cp starter/.env.example starter/.env
```

Windows のコマンド プロンプトでは、次のようにします。

```bat
copy starter\.env.example starter\.env
```

`.env` をテキストエディターで開き、次の3項目を書きます。`SORUS_SAMPLE` は使う作例の名前です。

```dotenv
SORUS_DATA_URL=https://data.example.com
SORUS_USE_FIXTURES=0
SORUS_SAMPLE=kasumi
```

`starter` フォルダーで `npm run dev` を実行します。画面の右下に「data.example.com の記事」のように置き場の名前が出て、自分の記事と画像が見えれば成功です。同じ PC で動く SORUS にもつなげます。

## 3. 読者向けサイトを公開する

ここでは Cloudflare を使います。Workers Builds か Pages に Git リポジトリを接続し、次の値を入れます。

| 設定欄 | 入力するもの |
| :--- | :--- |
| Root directory | `starter`（リポジトリには `samples/` と `fixtures/` も含めます） |
| Build command | `npm run build` |
| ビルド時の環境変数 | 手順2の3項目と、`NODE_VERSION=24` |
| Pages の Build output directory | `dist` |
| Workers Builds の Deploy command | `npx wrangler deploy` |

Workers Builds では、次の内容で `starter/wrangler.jsonc` を作ってコミットします。`name` は Worker の名前に、`compatibility_date` は利用する日付に変えます。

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

`npx wrangler preview` には `previews` が必要です。専用の設定がなければ、空のままで構いません。 [Worker Previews の設定](https://developers.cloudflare.com/workers/previews/configuration/)

公開できたら、`https://example.com` を割り当てます。 [Workers での Astro 静的サイト公開](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/)・[Pages のビルド設定](https://developers.cloudflare.com/pages/configuration/build-configuration/)

記事を公開するたびに自動で作り直すには、本番ブランチ用の Deploy Hook を作り、発行された URL を控えます。この URL は人に見せないでください。 [Workers の Deploy Hooks](https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks/)・[Pages の Deploy Hooks](https://developers.cloudflare.com/pages/configuration/deploy-hooks/)

## 4. SORUS の管理画面に入力する

上部メニューの「設定」から「基本設定」を、「公開」から「ほかのサイトやアプリで使う」を開きます。

| 入力欄 | 入力するもの | 補足 |
| :--- | :--- | :--- |
| サイト名 | 読者向けのサイト名 | 見出しやページの題名に出ます |
| 公開サイトURL | `https://data.example.com` | **データの置き場**の URL です |
| 公開したら知らせる URL | Deploy Hook の URL | 任意。「試しに送る」でビルドが始まることを確かめて保存します。保存後は画面に表示されません |
| 読者が見るサイト | `https://example.com` | 任意。入力すると、SORUS 自身の読者向けページが止まります。両方を見せるなら空欄にします |
| 確認に使うページ | `http://localhost:4321/preview` | 任意。下書きを確かめるときに使います |

公開サーバーを使っている場合は「公開サーバーへ反映する」を押します。静的書き出しの場合は、次の書き出しと反映で切り替わります。 [外部サイトに表示を任せる](https://sorus.app/external-display)

## 5. 公開後に確かめる

- [ ] `https://example.com/` に、記事と画像が表示される。
- [ ] `https://data.example.com/api-data/site.json` に、`"schema": 1` がある。
- [ ] Deploy Hook を設定した場合、記事を公開するとビルドが始まり、サイトに反映される。
- [ ] 「読者が見るサイト」を入力した場合、`https://data.example.com/` に SORUS のページが出ない。

## 元に戻す

1. 「読者が見るサイト」を空欄にして保存します。
2. 公開サーバーへ反映するか、静的サイトを書き出して反映します。
3. 通知も止めるなら、「公開したら知らせる URL」を空欄にし、「保存した URL を消す」にチェックを付けて保存します。公開サーバーには、もう一度反映します。

## 下書きを確かめる

1. SORUS のデスクトップ版と同じ PC で、`starter` フォルダーの `npm run dev` を実行します。
2. 「確認に使うページ」に `http://localhost:4321/preview` を保存します。ターミナルに別の番号が出たら、その番号に合わせます。
3. 記事か固定ページの編集画面で「公開デザインで確認」を押します。

下書きは、同じ PC の中だけで表示されます。公開したサイトの `/preview` には案内だけが出ます。

うまくいかないときは [困ったとき](troubleshooting.md) を見てください。
