# SORUS ヘッドレス制作キット

<p><a href="#作例"><picture>
  <source media="(max-width: 600px) and (prefers-reduced-motion: no-preference)" srcset="docs/images/banner-narrow-motion.webp">
  <source media="(max-width: 600px)" srcset="docs/images/banner-narrow.webp">
  <source media="(prefers-reduced-motion: no-preference)" srcset="docs/images/banner-motion.webp">
  <img src="docs/images/banner.webp" width="100%" alt="作例のトップページを短冊のように並べた帯。どの画面の絵も、開いたまま静かに動き続ける">
</picture></a></p>

開くと絵が静かに動き出すサイトを、作例を選んで作れるキットです。記事は [SORUS](https://sorus.app/) で書き、見た目は自由に決められます。

SORUS が手元になくても、見本の記事ですぐ試せます。同梱のスターターは Astro 製ですが、ほかの技術でも作れます。

## すぐ試す

[Node.js](https://nodejs.org/ja/download) 24 以上を入れ、ターミナルに次の3行を貼ります。Windows では「コマンド プロンプト」を使います。

```sh
git clone https://github.com/ryuzi/sorus-headless-kit.git
cd sorus-headless-kit
npm start
```

ブラウザが開き、湖に霧が流れれば成功です。初回だけ準備に1分ほどかかります。終えるときは `Ctrl` + `C` を押します。

作例の名前を付けると、その作例が開きます。

```sh
npm start momiji
```

**Git がないとき**は、[ZIP をダウンロード](https://github.com/ryuzi/sorus-headless-kit/archive/refs/heads/main.zip)して展開し、`starter` フォルダーが見える場所で `npm start` だけを実行します。Windows なら、その場所でエクスプローラーのアドレス欄に `cmd` と入力して Enter を押すと、コマンド プロンプトが開きます。

うまくいかないときは [困ったとき](docs/troubleshooting.md) を見てください。

## 自分にも作れる？

AI に次の文と [ONE-SHOT.md](ONE-SHOT.md) だけを渡したら、人の手直しなしで、ここまでできました。左は、すぐ下の[依頼文](#ai-に頼む)をそのまま渡した結果です。

<table>
<tr>
<td width="50%" valign="top">「駅前の小さな花屋のサイトです。季節の花束が自慢です。開いただけで行ってみたくなるような、きれいなサイトにしてください。何もしなくても静かに動いているのがいいです。あとはおまかせします。」</td>
<td width="50%" valign="top">「祖母から継いだ小さな和菓子屋のサイトです。店の裏の庭の紅葉が毎年とてもきれいです。見た人がはっとするような美しいサイトにしてください。何もしなくても静かに動いているのがいいです。あとはおまかせします。」</td>
</tr>
<tr>
<td valign="top" nowrap><img src="docs/images/try-flower.webp" alt="できた花屋のサイト。見出し「花束を、帰り道に。」の横に、紙で包んだ色とりどりの花束が描かれている"><br><b>約18分</b> · Codex（GPT-6.2 Sol）</td>
<td valign="top" nowrap><img src="docs/images/try-garden.webp" alt="できた和菓子屋のサイト。画面いっぱいの紅葉の庭に、灯籠と池、和菓子と抹茶が描かれている"><br><b>約16分</b> · Claude Sonnet</td>
</tr>
</table>

途中の判断は、すべて AI に任せました。時間は、キットを取得した状態から測った目安です。AI と PC で変わり、できばえも毎回同じではありません。右の見出しは、キットの当時の見本文です。この庭にあとから手を入れたものが、作例の[紅葉](samples/momiji/README.md)です。

### AI に頼む

【 】の中を自分の言葉に変えて、AI に貼ってください。Codex や Claude Code のように PC のファイルを操作できる AI なら、完成まで任せられます。

```text
次のページを読み、その手順でサイトを作ってください。
https://raw.githubusercontent.com/ryuzi/sorus-headless-kit/main/ONE-SHOT.md

【駅前の小さな花屋】のサイトです。【季節の花束】が自慢です。
【開いただけで行ってみたくなるような、きれいなサイト】にしてください。
何もしなくても静かに動いているのがいいです。あとはおまかせします。
```

できたサイトは、キットのフォルダーで `npm start` を実行すると、いつでも開けます。

## 作例

画像を押すと、見どころと変え方が開きます。

<table>
<tr>
<td width="33%" valign="top" nowrap><a href="samples/kasumi/README.md"><img src="samples/kasumi/preview-front.webp" alt="霞のトップ。霧の流れる山あいの湖"></a><br><b>霞</b><br>アート・エッセイ・スタジオ<br><code>npm start kasumi</code></td>
<td width="33%" valign="top" nowrap><a href="samples/yunagi/README.md"><img src="samples/yunagi/preview-front.webp" alt="夕凪のトップ。窓の向こうの夕暮れの海"></a><br><b>夕凪</b><br>喫茶店・小さなお店<br><code>npm start yunagi</code></td>
<td width="33%" valign="top" nowrap><a href="samples/momiji/README.md"><img src="samples/momiji/preview-front.webp" alt="紅葉のトップ。縁側から眺める秋の庭"></a><br><b>紅葉</b><br>和菓子屋・季節のたより<br><code>npm start momiji</code></td>
</tr>
<tr>
<td valign="top" nowrap><a href="samples/shosai/README.md"><img src="samples/shosai/preview-front.webp" alt="書斎のトップ。窓辺の机に開いた本と灯り"></a><br><b>書斎</b><br>文芸・出版<br><code>npm start shosai</code></td>
<td valign="top" nowrap><a href="samples/shinbun/README.md"><img src="samples/shinbun/preview-front.webp" alt="新聞のトップ。紙面が流れる夜明けの大通り"></a><br><b>新聞</b><br>メディア・ニュース<br><code>npm start shinbun</code></td>
<td valign="top" nowrap><a href="samples/kenchiku/README.md"><img src="samples/kenchiku/preview-front.webp" alt="建築索引のトップ。コンクリートの壁と浮かぶ階段"></a><br><b>建築索引</b><br>建築・ブログ・個人サイト<br><code>npm start kenchiku</code></td>
</tr>
<tr>
<td valign="top" nowrap><a href="samples/garou/README.md"><img src="samples/garou/preview-front.webp" alt="白壁画廊のトップ。天窓の光が差す展示室"></a><br><b>白壁画廊</b><br>写真・作品集<br><code>npm start garou</code></td>
<td valign="top" nowrap><a href="samples/kuro/README.md"><img src="samples/kuro/preview-front.webp" alt="黒曜のトップ。緑の光が流れる黒曜石"></a><br><b>黒曜</b><br>スタジオ・ポートフォリオ<br><code>npm start kuro</code></td>
<td valign="top" nowrap><a href="samples/tech-docs/README.md"><img src="samples/tech-docs/preview-front.webp" alt="技術書のトップ。動き続ける時計の分解図"></a><br><b>技術書</b><br>技術文書・ハンドブック<br><code>npm start tech-docs</code></td>
</tr>
</table>

絵は画像ファイルを使わず、すべて CSS で描いています。端末を暗い画面に切り替えると、絵も変わります。

## 次にすること

- [自分の記事につないで公開する](docs/publish.md)
- [作例を選ぶ、使い続ける、足す](docs/samples.md)
- [動く絵の描き方](docs/css-craft.md)と、[組版・配色の考え方](docs/design-system.md)
- [困ったとき](docs/troubleshooting.md)

ライセンスは [MIT](LICENSE) です。
