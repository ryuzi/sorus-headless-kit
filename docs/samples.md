# 作例を選ぶ、使い続ける、足す

## 選ぶ

[README の一覧](../README.md#作例)から気になるものを選び、キットのフォルダーで `npm start <名前>` を実行します。ほかの作例を開くと、前のものと自動で入れ替わります。

- 記事一覧や記事のページも開いて、読みやすさを比べてください。
- 記事がまだないサイトの見え方は、`npm start momiji -- --fixture minimal-site` で確かめられます。
- つなぐ前の画面に出る店名、見出し、紹介文は見本です。自分の SORUS につなぐと、自分のものに変わります。

## 使い続ける

`starter/.env` に作例の名前を書きます。`.env` の作り方は [自分の記事につなぐ手順](publish.md#2-手元で自分の記事を表示する) にあります。

```dotenv
SORUS_SAMPLE=shosai
```

以後は `starter` フォルダーの `npm run dev` で、その作例が開きます。書かなければ霞（`kasumi`）です。公開先にも同じ値を設定します。

## 自分のサイトに変える

作例は手本として残し、複製したほうを書き換えます。AI に任せるなら、[README の文](../README.md#ai-に頼む)を貼るだけです。自分で変える場合は、[作例を複製する手順](../ONE-SHOT.md#4-生成する)のあと、各作例の説明にある「変えたいもの」の表から試してください。

## キットに作例を足す

`samples/<名前>/` に次の3つを置くと、自動で読み込まれます。

| ファイル | 中身 |
| :--- | :--- |
| `sample.json` | 名前、用途、書体、撮影の設定、つなぐ前の見本文 |
| `style.css` | 色、書体、組み方、絵、動き |
| `README.md` | 見どころ、起動のしかた、変え方 |

`sample.json` の項目です。

| 項目 | 内容 |
| :--- | :--- |
| `slug`、`name`、`category`、`summary` | 必須。`slug` はフォルダー名と同じにします |
| `fontsUrl`、`iconUrl` | 書体の CSS と、ブラウザのタブに出る絵 |
| `sectionReveal` | `false` にすると、共通のセクションの登場演出を使いません |
| `demo` | つなぐ前に出る見本文。`ja` と `en` のそれぞれに `name`、`title`、`lede` を書きます |
| `capture` | 撮影の設定。`scheme` は `light` か `dark`。`width` は撮影する幅（省略時は 960）、`motion: true` で動く画像も作ります。`focus` に CSS セレクタを書くと、そこまでスクロールして撮ります |

置いたら、次の順に仕上げます。

1. `starter` フォルダーで `npm run sync:samples` を実行し、短縮コマンドと `.env.example` の一覧を更新します。
2. 通常の画面と、記事0件の画面を開いて確かめます。
3. 下の手順で画像を撮り、README の一覧と作例の `README.md` に載せます。

## 画像を撮り直す

最初に一度だけ、画像を書き出す道具を入れます。

```sh
npm --prefix starter install --no-save sharp@0.35.6
```

トップと記事一覧の画像は、作例ごとに撮ります。`--sample` を省くと、すべての作例を撮ります。

```sh
node tools/visual-audit.mjs --previews --sample momiji
```

README の帯の画像は、すべての作例からまとめて作ります。作例を足すと、帯にも自動で加わります。

```sh
node tools/visual-audit.mjs --banner
```

撮影には Chrome とインターネット接続を使います。Edge で撮る場合は、環境変数 `BROWSER_CHANNEL` を `msedge` にします。
