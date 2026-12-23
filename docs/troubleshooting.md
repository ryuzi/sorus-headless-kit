# 困ったとき

## 起動するとき

| 起きること | 次にすること |
| :--- | :--- |
| Windows で「このシステムではスクリプトの実行が無効になっているため」と出る | PowerShell の設定で止まっています。「コマンド プロンプト」を開き、同じコマンドを実行します |
| `npm` や `git` が見つからないと出る | `npm` は [Node.js](https://nodejs.org/ja/download) に含まれます。入れたあとはターミナルを開き直します。Git は、[ZIP](https://github.com/ryuzi/sorus-headless-kit/archive/refs/heads/main.zip) を使えば不要です |
| `package.json` が見つからない（`ENOENT`）と出る | 場所が違います。`starter` フォルダーが見える場所へ移動して `npm start` を実行します。ZIP を展開すると、同じ名前のフォルダーが二重になることがあります |
| `Unknown file extension ".ts"` と出る | Node.js が古いときの表示です。`node -v` で確かめ、24 以上を入れます |
| 作例が見つからないと出る | 表示された一覧から名前を選びます |
| `Cannot find module` と出る | 準備が途中で止まっています。`starter` フォルダーで `npm ci` を実行してから、もう一度起動します |
| ブラウザが開かない | ターミナルに出た `http://localhost:4321/` のような URL を開きます |

## 表示するとき

| 起きること | 次にすること |
| :--- | :--- |
| 絵が動かない | OS で動きを減らす設定にしていると、絵は止まります。Windows では「アニメーション効果」を確かめます |
| `npm start` で、選んだ作例ではなく霞が開く | `npm start shosai` のように名前を付けます。`starter/.env` で決めた作例は、`starter` フォルダーの `npm run dev` で開きます |
| 自分の記事ではなく見本が出る | `starter/.env` に `SORUS_DATA_URL` を書き、`SORUS_USE_FIXTURES=0` にして、起動し直します |
| データの取得が `HTTP 404` などで失敗する | `SORUS_DATA_URL` は `/api-data/` の手前までです。`<URL>/api-data/site.json` をブラウザで開いて確かめます |

## 公開するとき

| 起きること | 次にすること |
| :--- | :--- |
| `npm run build` が、取得先の指定がないと言って止まる | `starter/.env` か、公開先のビルド時の環境変数に `SORUS_DATA_URL` を設定します。見本で試すなら `SORUS_USE_FIXTURES=1` にします |
| `Unknown SORUS_SAMPLE` と出る | `SORUS_SAMPLE` を、`samples/` にあるフォルダーの名前にします |

つなぎ方と設定は [自分の記事につないで公開する](publish.md) にあります。
