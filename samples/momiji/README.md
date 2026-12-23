# 紅葉 (Momiji)

和菓子屋の縁側から秋の庭を眺める作例です。西日の明るい庭には練り切りと栗まんじゅう、抹茶を置きました。暗い画面では月が出て、石灯籠に明かりがともります。

| トップ | 記事一覧 |
| :--- | :--- |
| <picture><source media="(prefers-reduced-motion: no-preference)" srcset="preview-motion.webp"><img src="preview-front.webp" width="480" alt="紅葉のトップ"></picture> | <img src="preview-list.webp" width="480" alt="紅葉の記事一覧"> |

**向いているサイト**　和菓子屋・お店・季節のたより

キットのフォルダーで、次のコマンドを実行すると開きます。

```sh
npm start momiji
```

記事がないときの画面は、`npm start momiji -- --fixture minimal-site` で見られます。

## 庭を調整する

[style.css](style.css) は夕空、木立、池、縁側を奥から順に重ねます。木や菓子の形は CSS 内の SVG で描き、池の光にはグラデーションとマスクを使います。水面の高さは `--shore`、水に映る紅葉の濃さは `--reflect`、葉の色合いは `--tree-filter` で調整できます。枝、落ち葉、水面、湯気は端末の「動きを減らす」が有効なときに静止します。

[sample.json](sample.json) の `demo` には同梱の見本データで表示する日英の店名、見出し、紹介文があります。
