# 夕凪 (Yunagi)

海辺の喫茶店を想定した作例です。窓の向こうで夕日が海に触れ、岬の灯台に明かりがともります。暗い画面では空の紫が深まり、海に夕日の名残が浮かびます。

| トップ | 記事一覧 |
| :--- | :--- |
| <picture><source media="(prefers-reduced-motion: no-preference)" srcset="preview-motion.webp"><img src="preview-front.webp" width="480" alt="夕凪のトップ"></picture> | <img src="preview-list.webp" width="480" alt="夕凪の記事一覧"> |

**向いているサイト**　喫茶店・小さなお店

キットのフォルダーで、次のコマンドを実行すると開きます。

```sh
npm start yunagi
```

記事がないときの画面は、`npm start yunagi -- --fixture minimal-site` で見られます。

## 窓辺の景色を調整する

[style.css](style.css) の `@layer tokens` で明暗の空と海の色を調整できます。`.scene` では空と雲、水平線と波、岬と岸辺を重ねています。太陽の位置は `--sun-x` と `--sun-y`、岬と灯台の輪郭は `clip-path` で調整できます。端末の「動きを減らす」が有効なときは雲と波が静止します。

[sample.json](sample.json) の `demo` には同梱の見本データで表示する日英の店名、見出し、紹介文があります。
