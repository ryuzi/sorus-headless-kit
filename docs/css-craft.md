# 動く絵を CSS で描く手引き

作例の扉にある絵と動きを、自分の題材で作るための手引きです。考え方と要点をここに書き、コードは作例の `style.css` を直接読みます。どの作例も、画像ファイル、JavaScript、canvas を使いません。 [作例の一覧](../README.md#作例)

## 共通の約束

| 約束 | 内容 |
| :--- | :--- |
| 先に静止画 | 動きを全部消した画面で、絵、文字、色、余白を仕上げる。動きはそのあとに足す |
| 動きを減らす設定 | 装飾の動きは `@media (prefers-reduced-motion: no-preference)` の内側だけに書く。減らす設定では、同じ構図の静止画になる |
| 対応していないブラウザ | `@supports` で囲み、動きがなくても読める状態を用意する |
| 書く場所 | 色と素材は `@layer tokens`、絵と動きは `@layer design`。共通の動きを上書きするときは `@layer motion`。`@property` の登録だけは最上位に置く |
| 動かすもの | `transform` と `opacity` を中心にする。`width` や `top` を動かすと、かくつきやすい |

## 技法 0 — 扉に動く風景を描く

### 一枚の絵を決める

題材から、見えるもの、光の来る方向、文字を置く静かな場所を決めます。場所の説明ではなく、**その場にいて目にする一場面**を選ぶと、絵に主役が生まれます。人、猫、湯気、舟のような小さなものを1つ置くと、大きさと気配が伝わります。

文字の場所は、あとから空けるのではなく、絵の中に最初から作ります。霞は光の反対側の空、書斎は窓の横の壁、白壁画廊は絵の横の白い壁です。 [作例ごとの扉の絵](../ONE-SHOT.md#3-方向を提案して作例を選ぶ)

自分の題材に近い絵の作例を複製して始めます。まず元の絵がそのまま動く状態にして、色、形、質感の順に差し替えると、途中で崩れません。 [作例を複製する手順](../ONE-SHOT.md#4-生成する)

### 物のつじつまを書き出す

写真のように描く必要はありません。ただ、物が浮いたり突き抜けたりすると、美しくても違和感が残ります。描く前に、実物をどう作り、どう置くかを思い出して、絵の中の物の関係を1行ずつ書き出します。

- **中と外:** お茶は、湯のみの中にある。
- **支えと接する所:** 湯のみは、底が盆に接して立つ。
- **前後:** 急須は、湯のみより手前にある。
- **大きさの比:** 湯のみの高さは、急須の半分ほど。
- **光と影:** 光は左の窓から来て、影は右へ落ちる。

中に入る物は、入れ物を**奥の面**と**手前の面**に分け、中身を間に挟みます。中身の根元は手前の面で隠れ、縁の近くには影が落ちます。持つ、挿す、包む、載せる、掛けるも同じで、片方を奥に回る部分と手前に来る部分に分け、もう片方を挟みます。手に持つ物なら、手のひら、物、指の順に重ねます。

### 奥から手前へ重ねる

扉には、装飾用の `.scene` に空の `<i>` が16枚あります。`:nth-child()` で1枚ずつ選び、奥から順に塗ります。`::before` と `::after` も使えるので、HTML を変えずに48面まで重ねられます。多くの作例では、どの層が何かを `style.css` のコメントに番号で書いてあります。 [扉の構造](../starter/src/components/FrontSections.astro)

- **寸法は1つの単位から決めます。** 絵を1枚の盤に描くと考え、盤の幅を `--stage` で決めます。位置と大きさをすべてその割合で書くと、画面が変わっても絵の関係が崩れません。建築索引と白壁画廊が分かりやすい例です。
- **狭い画面では縮めずに切り取ります。** `--stage` に下限を付け、見せる場所を `--pan` で選びます。
- **遠いものは空の色に近づけます。** 手前ほど暗く、くっきりさせます。形の間に霧や光を1枚挟むと、距離が生まれます。
- **上下の端をページの背景色に溶かします。** 額縁が消え、下の記事へ自然につながります。

### 描き方を選ぶ

| 描きたいもの | 向く方法 | 見る作例 |
| :--- | :--- | :--- |
| 空、太陽、灯り、床 | CSS のグラデーション | 霞、夕凪 |
| 山、建物、人影など、一色の形 | SVG を `mask` にして、色は外から塗る。昼と夜で形を使い回せる | 新聞、黒曜 |
| 本、菓子、紅葉など、何色も使うもの | 色付きの SVG を背景にする | 書斎、紅葉 |
| 霧、水面、岩肌、紙の目 | SVG の `feTurbulence` が作るノイズ | 霞、書斎 |
| 天井、通り、めくれる頁など、傾いた面 | 平らに描き、`perspective` と `rotateX()`、`rotateY()` で倒す | 白壁画廊、新聞、書斎 |
| 斜めから見た円盤 | 真上から描き、回してから `scaleY()` でつぶす | 技術書 |

傾いた面を使うときは、目の高さと消える点を絵全体で1つにそろえます。1つでもずれると、貼り付けたように見えます。

### 細かな絵は、小さなスクリプトに描かせる

座標を手で並べると、点が足りず、切り紙のように見えます。書斎の机と新聞の街は、**描画スクリプトが何千もの線を計算し、SVG にして、`data:` の URL で `style.css` に書き込んだもの**です。スクリプトは描くときだけ使い、サイトでは動きません。

![スクリプトが描いた、丘の上の一本の木](images/drawn-tree.webp)

次のスクリプトが、上の木と丘を描きます。`samples/<名前>/draw.mjs` に保存し、`style.css` の `@layer tokens` に `--tree: none;` の行を足してから実行します。

```sh
node samples/my-site/draw.mjs samples/my-site/style.css
```

```js
import { readFileSync, writeFileSync } from 'node:fs';

let seed = 9; // 変えると、同じ骨組みで別の枝ぶりになる
const rand = (a, b) => a + (b - a) * ((seed = seed * 48271 % 2147483647) / 2147483647);
const at = (...numbers) => numbers.map((v) => Math.round(v)).join(' ');
const sun = [-.75, -.66]; // 光の来る向き。すべての部品がこれを見て明暗を決める

// 縁の乱れ: 線の真ん中をずらすことを、短くなるまで繰り返す。丘、岩、雲、破れた紙にも使える
const rough = (a, b, sway) => {
  if (b[0] - a[0] < 7) return [b];
  const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + rand(-sway, sway)];
  return [...rough(a, middle, sway * .55), ...rough(middle, b, sway * .55)];
};
const land = [[0, 880], ...rough([0, 880], [900, 770], 20), ...rough([900, 770], [1600, 850], 20)];
let grass = '';
for (const [x, y] of land) for (let i = 0; i < 4; i++) grass += `M${at(x + rand(-5, 5), y + 4)}l${at(rand(1, 8), rand(-18, -6))}`;

// 骨組み: 幹が枝に分かれるたびに短く細くなり、先に葉の房が付く
let bark = '', rim = '';
const tones = ['#1d3a3c', '#2b5a3f', '#4c7f3c', '#8aa93f', '#e6d566'].map((color) => ({ color, d: '' })); // 影は青く、光は黄色く
const grow = (x, y, angle, length, width) => {
  const [dx, dy] = [Math.cos(angle) * length, Math.sin(angle) * length], bend = rand(-.12, .12) * length;
  const curve = (shift) => `M${at(x + shift, y)}q${at(dx / 2 + bend, dy / 2, dx, dy)}`;
  bark += `<path stroke-width='${width.toFixed(1)}' d='${curve(0)}'/>`;
  rim += curve(-width * .36); // 幹の、光のある側の縁
  if (length < 90) leaves(x + dx, y + dy);
  if (length > 58) for (const turn of [rand(-.62, -.3), rand(-.1, .16), rand(.32, .66)]) grow(x + dx, y + dy, angle + turn, length * rand(.68, .82), width * .64);
};
const leaves = (x, y) => {
  for (let i = 0; i < 30; i++) {
    const turn = rand(0, 6.28), far = Math.sqrt(rand(0, 1)), [dx, dy] = [Math.cos(turn) * far, Math.sin(turn) * far * .75];
    const facing = dx * sun[0] + dy * sun[1]; // 房の中で、光を向いているか
    const near = ((x - 900) * sun[0] + (y - 340) * sun[1]) / 260; // 木の全体で、光に近いか
    const tone = Math.round(1.7 + facing * 1.5 + near * 1.3 + rand(-.6, .6));
    tones[Math.max(0, Math.min(4, tone))].d += `M${at(x + dx * 52, y + dy * 52)}l${at(rand(-6, 6), rand(-6, 6))}`;
  }
};
grow(900, 790, -1.55, 160, 48);

// 塗る順は、形、縁に当たる光、質感、落ちる影。奥のものから描く
const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 1000' fill='none' stroke-linecap='round'>
  <linearGradient id='g' x2='.7' y2='1'><stop stop-color='#b9b45a'/><stop offset='.45' stop-color='#5f8646'/><stop offset='1' stop-color='#23463c'/></linearGradient>
  <filter id='soft' x='-.3' y='-1' width='1.6' height='3'><feGaussianBlur stdDeviation='14 5'/></filter>
  <filter id='grain' x='0' y='0' width='1' height='1'><feTurbulence type='fractalNoise' baseFrequency='.018 .16' numOctaves='4'/><feColorMatrix values='0 0 0 0 .05 0 0 0 0 .16 0 0 0 0 .14 3 0 0 0 -1.25'/><feComposite in2='SourceAlpha' operator='in'/></filter>
  <clipPath id='hill'><path id='land' d='M0 1000L${land.map((point) => at(...point)).join(' ')}V1000z'/></clipPath>
  <path stroke='#7f9a4a' stroke-width='1.6' d='${grass}'/>
  <use href='#land' fill='url(#g)'/><use href='#land' fill='#000' filter='url(#grain)' opacity='.5'/>
  <g clip-path='url(#hill)'><ellipse cx='1070' cy='812' rx='330' ry='24' fill='#12302f' opacity='.65' filter='url(#soft)'/></g>
  <g stroke='#33251f'>${bark}</g><path stroke='#b98a52' stroke-width='2.4' opacity='.8' d='${rim}'/>
  ${tones.map(({ color, d }) => `<path stroke='${color}' stroke-width='6' d='${d}'/>`).join('')}
</svg>`;

// 書き出し: CSS の「--tree: none;」の値を、描いた絵に置き換える。何度でもやり直せる
const [,, file] = process.argv;
const css = readFileSync(file, 'utf8');
if (!/--tree:/.test(css)) throw new Error(`${file} に --tree: none; の行を足してください`);
const uri = `url("data:image/svg+xml,${svg.replace(/\n\s*/g, '').replaceAll('%', '%25').replaceAll('#', '%23')}")`;
writeFileSync(file, css.replace(/--tree:.*/, () => `--tree: ${uri};`));
console.log(`${Math.round(uri.length / 1024)} KB`);
```

できた絵は、`@layer design` で `.scene` の1枚に敷きます。次は、いちばん手前の層を置き換える例です。残りの層も、奥から順に自分の空や光に替えていきます。

```css
[data-design='my-site'] .scene > i:nth-child(16) {
  inset: 0;
  inline-size: auto;
  block-size: auto;
  background: var(--tree) 50% 100% / cover no-repeat;
  /* 元の作例の指定を外す */
  opacity: 1;
  mask: none;
  filter: none;
  animation: none;
}

[data-design='my-site'] .scene > i:nth-child(16)::before,
[data-design='my-site'] .scene > i:nth-child(16)::after { content: none; }
```

題材を変えるときも、進め方は同じです。

1. **骨組みを関数にする。** 木なら枝分かれ、街なら幅と高さの違う棟、本棚なら厚みの違う本です。種（`seed`）のある乱数を使うと、同じ絵を何度でも作り直せます。
2. **縁を三段階で乱す。** 大きな形、中くらいの起伏、細かな凹凸の順に足します。同じ形を並べるときは、1つずつ大きさと向きを変えます。
3. **光の向きを1つ決め、全部の部品に見せる。** 光を向いた面は暖かく明るく、反対は青く暗くします。光の側の縁に細い線、足元に落ちる影を足すと、厚みと重さが出ます。
4. **質感を重ねる。** 木目、紙の線、ノイズを、形の内側だけに薄く重ねます。
5. **`style.css` に書き出し、画面で見る。** 見て、数を変えて、書き出すことを繰り返します。

スクリプトは作例のフォルダーに残しておくと、あとから描き直せます。座標は整数に丸め、同じ色の線は1つの `path` にまとめ、同じ形は `<symbol>` に1回だけ描いて `<use>` で使い回すと、容量が大きく減ります。目安は、絵1枚で140KBまで（スクリプトが最後に表示する数）、`style.css` 全体で500KBまでです。

### 光で時間を描く

昼の色を暗くしても、夜にはなりません。光の場所を変え、別の時刻として描きます。形は使い回せます。

- **書斎**は、同じ絵の上に `--light` のグラデーションを、同じ形に切り抜いて `multiply` で重ねます。昼は窓、夜はランプと、光の1枚だけを替えます。
- **建築索引**は、壁に落ちる影をすべて同じ色で塗り、`darken` で重ねます。影が重なっても濃くならず、本物の影のようにつながります。
- **白壁画廊**は、差し込む光を `color-dodge` で重ねます。白い壁は輝き、絵の具は色を保ったまま明るくなります。
- **黒曜**は、面、筋、線の3枚の `mask` の後ろで、同じ光を動かします。光が通った場所だけ、石が内側から照らされます。

### 質感をノイズで織る

等間隔の波線や縞は、繰り返しがすぐ目につきます。`feTurbulence` のノイズなら、大小の揺らぎが混ざります。次は、水面の筋になる最小の形です。CSS の `url()` に入れるときは、`#` を `%23` と書きます。

```css
[data-design='my-site'] {
  --streaks: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='900' height='240'><filter id='f' x='0' y='0' width='1' height='1'><feTurbulence type='fractalNoise' baseFrequency='.0111 .17' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 8 0 0 0 -4.3'/></filter><rect width='900' height='240' filter='url(%23f)'/></svg>");
}
```

`baseFrequency` の左が横、右が縦の細かさです。小さいほど大きく伸びます。

| 見せたいもの | `baseFrequency` の目安 | 見え方 |
| :--- | :--- | :--- |
| 霧の塊 | `.0036 .0095` | 横に長い、大きな雲 |
| 水面の筋 | `.0111 .17` | 細く途切れた横の筋。縦を小さくすると、ゆったりした波 |
| 岩肌 | `.007 .009` | `feDiffuseLighting` で斜めから照らす |
| 雨脚 | `.21 .0072` | 縦の筋。速く落とし、わずかに傾ける |
| 紙の目 | `.55 .4` | ごく薄く、絵の全体に重ねる |

`feColorMatrix` の最後の行は、`8` が縁の硬さ、`-4.3` が量です。`stitchTiles='stitch'` を付けると端がつながり、横に流す素材に使えます。

### 静かに動かし続ける

動きは、風、水、火、機械のように、**その場で本当に動くもの**に付けます。文字は動かしません。

| 動き | 作り方 | 見る作例 |
| :--- | :--- | :--- |
| 流れる霧、雲、雨、紙面 | 端のつながる絵を敷き詰め、ちょうど1枚分だけ `transform` でずらして繰り返す | 霞、書斎、新聞 |
| 奥行き | 手前ほど速く、遠いほどゆっくり動かす | 霞、黒曜 |
| きらめく水面 | 同じ筋を2枚、違う大きさで逆向きに滑らせる | 霞、夕凪 |
| 風に揺れる枝、しっぽ、カーテン | 根元を `transform-origin` にして、数度だけ往復させる | 紅葉、書斎、建築索引 |
| 舞い落ちる葉 | 遠くは敷き詰めた絵を流し、手前は1枚ずつ回しながら落とす | 紅葉 |
| 動く日差し | 光の1枚を、床と壁で同じ秒数で傾ける | 白壁画廊、建築索引 |
| かみ合う歯車 | 歯の数の比と、回る秒数の比をそろえる | 技術書 |

- 重なる動きの周期は、`6.2s` と `9.4s` のように、割り切れない組み合わせにします。同じ場面が戻りにくくなります。
- `animation-delay` を負の値にすると、開いた瞬間から途中の動きが見えます。
- `mask`、`filter`、`opacity` を付けた層では、疑似要素も一緒に切り抜かれます。はみ出させたいものは別の層に置きます。
- 同じ要素に `translate` と `transform` を併用しないでください。ビルドで CSS を圧縮したときに、位置が崩れた例があります。

### 文字の場所を静かにする

文字の後ろにページの背景色を柔らかく敷くと、絵が動いても読めます。多くの作例では、`.lede` か `.hero-copy` の `::before` に敷き、濃さを `--calm` で決めています。文の幅と行数に合わせて広がるので、短い文では絵をほとんど隠しません。

雨や葉のように全面へ広がるものは、`mask` で文字の列だけ薄くします。

**文字の列は、絵や写真が始まる位置で終わらせます。** 短い見出しで組むと気づきにくい失敗です。長い見出しは中くらいの幅で絵に届き、読めなくなります。画面いっぱいに絵を敷く作例では、その位置を `--lane` に書き、文字の幅を次のように抑えています。

```css
max-inline-size: min(100%, var(--copy), var(--lane) - var(--gutter));
```

`--lane` は `48vi` のように画面の幅で決めるので、画面が狭まると、絵と一緒に文字の列も狭まります。はみ出す文は、下へ伸びます。絵と並べられない幅では文字の下に絵を置き、`--lane` を `100vi` に戻します。伸びた文が下の絵に重なるときは、絵を扉の下端に合わせて置き、`.hero` の下の余白を `calc(絵の高さ + 1.5rem)` のように取ります。写真の置き場所を変えたら、`--lane` も合わせます。 [画廊の例](../samples/garou/style.css)

### 開幕を付ける

文字は最初から見せ、絵だけをあとから現します。絵の描画に時間がかかっても、読み始めを待たせません。`.scene` を 0.7〜1.4 秒ほどで現す形が基本です。

題材に合う始まり方を1つ足すと、記憶に残ります。霞は光が昇り、技術書は重なった部品が離れ、建築索引は灯りが下の段から順にともり、黒曜は稜線が先に浮かびます。

### 違和感があれば、上から順に直す

| 見え方 | 足りないもの | 直すところ |
| :--- | :--- | :--- |
| 物が浮く、突き抜ける、大きさがおかしい | つじつま | [書き出した関係](#物のつじつまを書き出す)に合わせ、重ねる順、接する所の影、大きさを直す |
| 切り紙や積み木に見える | 輪郭の細かさ | 描画スクリプトで起伏と乱れを足す。同じ形の繰り返しを崩す |
| 一枚の板に貼り付いている | 層の間の空気 | 足元を溶かし、間に霧や光を挟む。遠い層を空の色へ近づける |
| 光だけが浮いている | 照り返し | 縁、近い面、水面にも光の色を回す |
| 面がつるりとしている | 質感 | 木目、筋、粒子を重ねる |

### 無操作で撮って並べ、一枚の絵として見る

開発サーバーを起動したまま、次を `starter/look.mjs` に保存して `node look.mjs` を実行します（見終えたら `look.mjs` と `look/` は消します）。ページごとに URL を直接開き、開幕が終わってから、明暗と2つの幅で数秒おきに撮ります。

開発サーバーの画像には、右下の「制作中」の表示と、下の Astro のツールバーも写ります（公開するサイトには出ません）。写したくないときは、[手順4の `.env`](../ONE-SHOT.md#4-生成する) がある状態で、`starter/` で `npm run build` のあと `npm run preview` を実行し、表示された URL を `site` にします（絵を直すたびにビルドし直します）。

```js
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const site = 'http://localhost:4321';
const text = '.site-header a, .hero :is(h1, p, a), .listing-header :is(h1, p, a)'; // 風景に重なる文字
mkdirSync('look', { recursive: true });
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
const look = async (colorScheme, path, width) => {
  const page = await browser.newPage({ colorScheme, viewport: { width, height: 900 } });
  await page.goto(site + path);
  const name = [path === '/' ? 'top' : 'list', colorScheme, width].join('-');
  let worst = { ratio: 21 };
  for (let shot = 1; shot <= 3; shot++) {
    await page.waitForTimeout(shot === 1 ? 5000 : 2500);
    await page.screenshot({ path: `look/${name}-${shot}.png` });
    // 文字だけを消して撮り、文字の色に最も近い背景の画素と比べる
    const hide = await page.addStyleTag({ content: '* { -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; }' });
    const behind = (await page.screenshot()).toString('base64');
    await hide.evaluate((style) => style.remove());
    const found = await page.evaluate(async ({ behind, text }) => {
      const image = await createImageBitmap(await (await fetch('data:image/png;base64,' + behind)).blob());
      const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d', { willReadFrequently: true });
      const light = ([r, g, b]) => [r, g, b].map((v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
      let worst = { ratio: 21 };
      for (const el of document.querySelectorAll(text)) {
        if (!el.checkVisibility()) continue;
        ctx.fillStyle = getComputedStyle(el).color;
        ctx.fillRect(0, 0, 1, 1);
        const ink = light(ctx.getImageData(0, 0, 1, 1).data);
        ctx.drawImage(image, 0, 0);
        const range = document.createRange();
        range.selectNodeContents(el);
        for (const { x, y, width, height } of range.getClientRects()) {
          if (width < 1 || y < 0 || y + height > innerHeight) continue;
          const { data } = ctx.getImageData(x, y, width, height);
          for (let i = 0; i < data.length; i += 4) {
            const back = light(data.subarray(i, i + 3));
            const ratio = (Math.max(ink, back) + .05) / (Math.min(ink, back) + .05);
            if (ratio < worst.ratio) worst = { ratio, text: el.textContent.trim().slice(0, 20) };
          }
        }
      }
      return worst;
    }, { behind, text });
    if (found.ratio < worst.ratio) worst = found;
  }
  console.log(name, worst.ratio.toFixed(2), worst.text);
  await page.close();
};
for (const colorScheme of ['light', 'dark']) {
  await Promise.all(['/', '/articles/'].flatMap((path) => [1440, 390].map((width) => look(colorScheme, path, width))));
}
await browser.close();
```

1. 主役を拡大して撮り、[書き出した関係](#物のつじつまを書き出す)を1行ずつ絵と照らします。合わない所は、飾りや質感より先に直します。
2. `look/` の画像を1枚ずつ開いて見ます。文字の重なりや欠けがなければ、[作例のトップ](../samples/shosai/preview-front.webp)と並べます。同じ棚に飾れる絵でしょうか。見劣りするなら、上の表の順に直して撮り直します。
3. 表示された数値は、撮った3回で最も読みにくい所のコントラストです。4.5 を下回ったら、`--calm` を上げるか、文字の後ろの絵を静かにします。葉のように時々しか通らないものがあれば、`shot <= 3` を増やします。
4. 動きを減らす設定と、記事も写真もない扉（`npm start -- --fixture minimal-site`）でも、完成した画面に見えるか確かめます。 [画面の確認項目](design-system.md#画面を確かめる)

## 技法 1 — スクロールに合わせて見せる

スクロール位置に動きを結び付けます。次の順番と条件で書くと、対応していないブラウザでも、動きを減らす設定でも、写真がそのまま見えます。

```css
@layer design {
  @media (prefers-reduced-motion: no-preference) {
    @supports ((animation-timeline: view()) and (animation-range: entry)) {
      [data-design='my-site'] .document-image {
        animation: my-site-focus linear both;
        animation-timeline: var(--my-site-timeline, view(block)); /* animation より後に書く */
        animation-range: entry 0% cover 40%;
      }

      @keyframes my-site-focus { from { transform: scale(1.06); clip-path: inset(4% 0); } }
    }
  }
}
```

- `animation` の一括指定は `animation-timeline` を元に戻すので、必ず後に書きます。`view()` をカスタムプロパティ経由で書くのは、ビルド時に2つの宣言がまとめられるのを防ぐためです。
- ページ全体のスクロールには、`@supports (animation-timeline: scroll())` と `scroll(root block)` を使います。
- 本文は透明にしません。読者は途中で止まることがあります。

作例では、白壁画廊の左右の列の歩く速さ、新聞の写真、黒曜の色が濃くなるヘッダー、書斎の墨が乗る写真で見られます。共通の登場演出（`.reveal-in`）と読書の進み具合は [共通のモーション CSS](../starter/src/styles/motion.css) にあります。

## 技法 2 — 触れたときに応える

カードの1枚に触れたとき、**ほかのカード**を少し沈めると、選んだ1件が浮かびます。キーボードで移動したときも同じにします。

```css
[data-design='my-site'] .card-grid:has(> .card:is(:hover, :focus-within)) > .card:not(:is(:hover, :focus-within)) > img {
  opacity: .5;
}
```

線が伸びる下線は建築索引、左の線が伸びる行は技術書、カードの縁を回る光は黒曜、コードの上を走る光沢は技術書にあります。回る光と光沢は `@property` で角度や位置を動かしています。登録はスタイルシートの最上位に置き、`@supports at-rule(@property)` で囲んで使います。

## 技法 3 — ページをつなげて見せる

一覧のカードから記事へ移るとき、画像と見出しがそのまま動いてつながります。キットの作例では、何もしなくても有効です。 [共通のモーション CSS](../starter/src/styles/motion.css)

自分で組み立てる場合は、一覧と記事の同じ要素に、同じ `view-transition-name` を付けます。同じ画面の中で名前が重なると遷移が無効になるので、同じ記事を2か所に出すときは片方だけに付けます。

## 技法 4 — 読んでいる場所を目次に示す

`:target-current` に対応するブラウザでは、JavaScript なしで目次の現在地を強調できます。技術書が使っています。色だけに頼らず、線や太さも変えます。

## 仕上げの確認

- [ ] 一度きりの動きが最後まで終わる。`opacity: 0` で始めたものは `1` で終わる。
- [ ] 弾む、点滅する、画面全体が大きく動く表現がなく、長く開いていても疲れない。
- [ ] キーボードで移動したときも、触れたときと同じ変化がある。
- [ ] `node tools/visual-audit.mjs --sample <名前>` が通る。 [検査の内容](design-system.md#自動で検査する)
