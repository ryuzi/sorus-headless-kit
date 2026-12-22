# CSS-CRAFT.md — 純 CSS で動きと光をつくる手引き

SORUS ヘッドレス制作キットの7作例で使う、純 CSS の動き・光・奥行きの技法集です。開いたまま動き続ける風景から、表示直後やスクロール、ホバー、ページ遷移で動く演出まで扱います。 [作例ギャラリー](README.md#デザインを選ぶ7つの作例)

コードは共通 CSS と各作例の `style.css` の抜粋です。作例のルールは `@layer design` に置き、共通の動きを上書きするときは `@layer motion`、`@property` の登録はスタイルシートの最上位を使います。別の作例に移すときは、対象の `data-design` と参照するトークンを揃えます。共通の入場（`.reveal-in`）、読書進捗、View Transitions は共通 CSS にあります。 [共通のモーション CSS](starter/src/styles/motion.css)

## なぜ「動きと光」が感動を決めるのか

まず静止した状態で組版と色を整えます。何に目を向けてほしいかを決め、題材や操作に合った動きを加えます。

動きが始まる前から本文を読めて、操作できるようにします。`prefers-reduced-motion: reduce` や非対応ブラウザでは静止した完成形を見せます。

## 共通の約束

| 約束 | 内容 |
| :--- | :--- |
| イージング | `starter/src/styles/motion.css` の `:root` に `--ease-expo: cubic-bezier(.16, 1, .3, 1)` と `--ease-quint: cubic-bezier(.22, 1, .36, 1)` を定義。作例は主に `--ease-expo` を使う |
| レイヤー | kit では、動きを `@layer motion`（共通）か各作例の `@layer design` の中に書く。監査がレイヤー外の宣言をエラーにする |
| メディア条件 | 装飾の動きは `@media (prefers-reduced-motion: no-preference)` の内側だけで有効にする |
| 対応検査 | `@supports` など機能に合った条件で囲み、非対応でも読める静止状態を用意する |
| 動かす属性 | 目安として、合成だけで済む `transform`、`opacity`、`clip-path` を中心にする。`width`・`top` などレイアウトを動かす属性は、かくつきやすい |

## 技法 0 — 扉に動く風景を描く

まず、サイトの題材から一枚の絵を思い浮かべます。何が見え、どこから光が来て、どこに文字を置けるでしょうか。「霞」なら、左に静かな空、右に朝日か満月、その下に山と湖があります。手前の霧が遠くの雲より速く流れるので、湖までの距離が伝わります。小さな舟が一艘あるだけで、景色の大きさと人の気配も伝わります。 [動く「霞」の作例](samples/kasumi/)・[実装](samples/kasumi/style.css)

奥の空から手前へ絵を重ね、遠いものほど空の色に近づけます。まず輪郭で何の風景かを伝えます。そこに質感、層の間の空気、光の照り返しが加わると、図形の重なりが風景に見えてきます。

| 題材 | 奥から手前へ | 文字を置くところ | 「霞」の部品の読み替え |
| :--- | :--- | :--- | :--- |
| 雨の夜の街 | 雲 → 遠いビル → 街灯 → 路面の反射 → 手前の雨 | 灯りの少ない壁 | 稜線をビルの屋根に、月を街灯に、湖を濡れた路面に。水面の筋を縦に伸ばすと雨脚になる |
| 深海 | 水の色 → 遠くの魚 → 岩棚 → 海藻 → 漂う粒 | 開けた水の中 | 稜線と岩肌を岩棚に、霧を底の濁りに。星の粒を大きくすると漂う粒になる |
| 紅葉の庭 | 空 → 淡い木立 → 池 → 枝 → 舞う葉 | 枝の切れ間 | 森を丸い樹冠に、湖と逆さの山を池に映る木立に、杉を画面の外から伸びる枝に |
| 星の降る砂漠 | 星 → 遠い砂丘 → 砂の筋 → 手前の岩 | 地平線の上の静かな空 | 稜線を長くなめらかな砂丘に、霧を舞う砂に。岩肌を横に引き伸ばすと風紋になる |

風景を主役にするなら、「霞」を複製して書き換えます。以下の CSS は「霞」の `style.css` の抜粋なので、`kasumi` を自分のスラッグに読み替えてください。ほかの作例から始めたときは、「朝」「夜」の色、「素材」、`main` のグリッド、「風景」、動きの節を「霞」から写します。 [作例を複製する手順](ONE-SHOT.md#4-生成する)

まず霞の景色がそのまま動く状態にして、空の色、輪郭、質感の順に自分の題材へ差し替えると、途中で絵が崩れません。キットの扉には、装飾専用の `.scene` に空の `<i>` が16枚並んでいます。`nth-child()` で奥から順に選べるので、HTML の変更は不要です。 [扉の構造](starter/src/components/FrontSections.astro)

### 絵の寸法と空を決める

山の高さ `--rise` と湖の深さ `--shore` を決め、ほかの層はこの2つの割合で置きます。画面の幅が変わっても、光と山と水の位置関係が保たれます。`--stage` は絵の幅です。狭い画面では絵を縮めずに左右を切り取るので、山が細く潰れません。どこを見せるかは `--pan` で選びます。

```css
@layer design {
  [data-design='kasumi'] .hero {
    --rise: clamp(15rem, 30vi, 34rem);
    --shore: clamp(9rem, 24svh, 18rem);
    --stage: max(100%, 62rem);
    --pan: calc((100% - var(--stage)) * .72);
    --light-x: 66%;
    --light-y: calc(var(--shore) + var(--rise) * .74);
    position: relative;
    isolation: isolate;
    overflow: clip;
  }

  [data-design='kasumi'] .scene {
    z-index: -1;
    background: linear-gradient(to top,
      var(--horizon) calc(var(--shore) + var(--rise) * .1),
      var(--dusk) calc(var(--shore) + var(--rise) * .6),
      var(--sky) calc(var(--shore) + var(--rise) * 1.2),
      var(--canvas));
  }

  [data-design='kasumi'] .scene > i {
    inset-block-end: var(--shore);
    inset-inline-start: var(--pan);
    inline-size: var(--stage);
    block-size: var(--rise);
  }
}
```

空は地平が最も明るく、上へ行くほど深くなり、最後にページの背景色 `--canvas` へ溶けます。`--horizon` を暖かくすると朝夕に、`--sky` に近づけると曇り空になります。

### 光を置き、まわりの空気を染める

太陽や月は小さな円ですが、光は山の幅より広く届かせます。中心から外へ、はじめは速く、あとはゆっくり薄くすると、光の縁が見えず、空気が湿って見えます。

```css
@layer design {
  [data-design='kasumi'] .scene > i:nth-child(2)::before {
    inset: calc(var(--rise) * -1.1) calc(var(--rise) * -1.5);
    background: radial-gradient(closest-side,
      var(--halo),
      color-mix(in srgb, var(--halo) 72%, transparent) 13%,
      color-mix(in srgb, var(--halo) 40%, transparent) 30%,
      color-mix(in srgb, var(--halo) 17%, transparent) 52%,
      color-mix(in srgb, var(--halo) 5%, transparent) 76%,
      transparent);
    content: '';
  }
}
```

`--halo` を橙にすると朝日、空より少し明るい青にすると月の光です。`inset` を小さくすると、街灯やランタンのような近い灯りになります。円の全面に雲の質感を重ねるとガラス玉に見えるので、雲は円より広い帯にして、円の一部にだけ掛けます。

### 輪郭を、大きな形から細かな乱れへ描く

山、森、杉は、SVG のパスで切り抜いた形です。「霞」の遠い山は `d='M0 500V280l14 0 8-3 14 6 14-7 …'` と始まります。`viewBox='0 0 2000 500'` の方眼で左下の `0 500` から高さ 280 まで上がり、あとは「右へ 8、上へ 3」のような短い線を 160 本ほどつないでいます。塗りは下ほど透明なグラデーションなので、足元が自然に霧へ消えます。

平たい図形に見える輪郭は、たいてい点が足りません。次の三段階で描くと、自然な細かさになります。

| 段階 | 稜線 | 木立 | 建物 |
| :--- | :--- | :--- | :--- |
| 大きな形 | 高さの違う峰を2つか3つ。光の下は谷にする | 岸から画面の端へ高くなる斜面 | 高い棟の集まる場所と、低い町並み |
| 中くらいの起伏 | 肩、鞍部、なだらかな尾根 | 木の背丈の違いと、ところどころの隙間 | 棟ごとに違う幅と高さ |
| 細かな乱れ | 数歩ごとの小さな凹凸 | 裾が広く先の細い枝ぶり | アンテナ、階段室、屋上の段差 |

点の数が多いので、短いスクリプトに描かせると確実です。`outline.mjs` に保存して `node outline.mjs ridge` を実行すると、CSS に貼れる `url(…)` が出ます。`trees` で木立、`roofs` で街並みになります。貼り終えたらファイルは不要です。

```js
let seed = 4; // 変えると、同じ骨組みで別の形になる
const rand = (a, b) => a + (b - a) * ((seed = seed * 48271 % 2147483647) / 2147483647);

// 大きな形: [横の位置, 高さ] で山と谷だけを決める。0 が上端、500 が足元
const big = [[0, 290], [480, 340], [980, 120], [1320, 290], [1640, 60], [2000, 210]];
const at = (x) => {
  const i = Math.max(1, big.findIndex(([end]) => end >= Math.min(x, 2000)));
  const [ax, ay] = big[i - 1], [bx, by] = big[i];
  return ay + (by - ay) * (1 - Math.cos(Math.PI * (x - ax) / (bx - ax))) / 2;
};

const draw = {
  ridge() { // 稜線: 前の揺れを引き継ぐ中くらいの起伏に、細かな乱れを足す
    let d = '';
    for (let x = 0, sway = 0; x < 2020; x += rand(7, 19)) {
      sway = sway * .9 + rand(-7, 7);
      d += `L${x.toFixed()} ${(at(x) + sway + rand(-2, 2)).toFixed()}`;
    }
    return d;
  },
  trees() { // 木立: 裾が広く先の細い木を、背丈をばらつかせて並べる
    let d = '';
    for (let x = 0; x < 2000;) {
      const h = rand(10, 48), w = 3 + h * .2;
      d += `L${x.toFixed()} ${(at(x) + rand(-4, 4)).toFixed()}l${[w * .7, -h * .45, w * .3, -h * .55, w * .3, h * .55, w * .7, h * .45].map((v) => v.toFixed(1)).join(' ')}`;
      x += w * 2 + rand(0, 7);
    }
    return d;
  },
  roofs() { // 屋根: 棟ごとに幅と高さを変え、アンテナ、階段室、段差を載せる
    let d = '';
    for (let x = 0; x < 2000;) {
      const w = rand(40, 110), y = at(x + w / 2) + rand(-42, 42);
      const top = [`h${w * .3}v-${rand(16, 44)}h2V${y}`, `h${w * .2}v-9h${w * .3}v9`, `h${w * .1}v-${rand(10, 26)}h${w * .5}V${y}`, ''];
      d += `V${y}${top[Math.floor(rand(0, 4))]}H${x += w}`;
    }
    return d.replace(/\d+\.\d+/g, (v) => (+v).toFixed(1));
  },
};
const d = draw[process.argv[2] ?? 'ridge']();
console.log(`url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 2000 500' preserveAspectRatio='none'><linearGradient id='g' x2='0' y2='1'><stop offset='.35'/><stop offset='1' stop-opacity='0'/></linearGradient><path fill='url(%23g)' d='M0 500${d}V500Z'/></svg>")`);
```

山の数と位置は `big`、同じ骨組みの別案は `seed` で変わります。`rand(-7, 7)` を大きくすると険しい岩山、小さくすると砂丘や丘になります。舟や人のような小さな主役は、`clip-path` か短いパスで、ひと目で分かる姿勢を選んで描きます。

### 稜線に光と岩肌を与える

同じ形を 1px ずらして2枚重ねます。奥の1枚は光に近いところだけ明るいので、稜線の細い縁が光ります。手前の1枚は、光のそばで光の色を帯び、足元では霧の色に近づきます。遠い山には、ノイズを斜めから照らした岩肌を薄く重ねます。

```css
@layer design {
  [data-design='kasumi'] .scene > i:is(:nth-child(3), :nth-child(5), :nth-child(7), :nth-child(11)) {
    background: radial-gradient(circle calc(var(--rise) * .8) at var(--light-x) 10%, color-mix(in srgb, var(--orb) 60%, var(--tone)), var(--tone));
    mask: var(--shape) 0 0 / 100% 100%;
  }

  [data-design='kasumi'] .scene > i:is(:nth-child(3), :nth-child(5), :nth-child(7), :nth-child(11))::before {
    inset-block-start: 1px;
    background:
      radial-gradient(ellipse 30% 130% at var(--light-x) 30%, color-mix(in srgb, var(--halo) var(--bathe, 0%), transparent), transparent),
      linear-gradient(var(--tone), color-mix(in srgb, var(--tone) 70%, var(--mist)));
    mask: var(--shape) 0 0 / 100% 100%;
    content: '';
  }

  [data-design='kasumi'] .scene > i:is(:nth-child(3), :nth-child(5))::after {
    background: var(--rock) 0 0 / 100% 170%;
    mix-blend-mode: soft-light;
    opacity: .34;
    content: '';
  }

  [data-design='kasumi'] .scene > i:nth-child(3) { --shape: var(--far); --tone: var(--ridge-1); --bathe: 60%; }
  [data-design='kasumi'] .scene > i:nth-child(5) { --shape: var(--second); --tone: var(--ridge-2); --bathe: 40%; block-size: calc(var(--rise) * .72); }
}
```

`--tone` は層の色です。遠い `--ridge-1` から手前の `--ridge-5` へ、空の色から暗い色に進めます。`--bathe` は光の染み込み方で、遠いほど大きくします。岩肌の `opacity` を上げると荒々しく、下げると霞みます。

手前の杉は枝ぶりが細かいので、一色の影絵でも絵になります。岩や壁のような広い面を手前に置くときは、同じ3枚重ねを使います。砂漠の試作では、黒く塗っただけの岩が切り紙に見え、縁の光と岩肌を加えると、手で触れそうな岩になりました。

### 質感をノイズで織る

「霞」の霧、水面、岩肌、星、空の粒子は、SVG の `feTurbulence` が作るノイズです。波線や等間隔の縞は繰り返しがすぐ目につきますが、ノイズは大小の揺らぎが混ざるので自然に見えます。次は、霧、水面の筋、岩肌の素材です。

```css
@layer tokens {
  [data-design='kasumi'] {
    --billow: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='1400' height='320'><linearGradient id='g' x2='0' y2='1'><stop stop-color='white' stop-opacity='0'/><stop offset='.5' stop-color='white'/><stop offset='.68' stop-color='white'/><stop offset='1' stop-color='white' stop-opacity='0'/></linearGradient><filter id='f' x='0' y='0' width='1' height='1' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='.0036 .0095' numOctaves='6' seed='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1 0 0 0 0' result='n'/><feComposite in='SourceGraphic' in2='n' operator='arithmetic' k2='1.5' k3='2.6' k4='-1.9'/></filter><rect width='1400' height='320' fill='url(%23g)' filter='url(%23f)'/></svg>");
    --streaks: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='900' height='240'><filter id='f' x='0' y='0' width='1' height='1' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='.0111 .17' numOctaves='3' seed='9' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 8 0 0 0 -4.3'/></filter><rect width='900' height='240' filter='url(%23f)'/></svg>");
    --rock: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='1000' height='400'><filter id='f' x='0' y='0' width='1' height='1' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='.007 .009' numOctaves='6' seed='7'/><feDiffuseLighting surfaceScale='22' lighting-color='white'><feDistantLight azimuth='-38' elevation='32'/></feDiffuseLighting></filter><rect width='1000' height='400' filter='url(%23f)'/></svg>");
  }
}
```

形は `baseFrequency` の2つの数でほぼ決まります。左が横、右が縦の細かさで、小さいほど大きく伸びます。横だけ小さければ横に、縦だけ小さければ縦に流れます。

| 見せたいもの | `baseFrequency` | 見え方 |
| :--- | :--- | :--- |
| 霧の塊 `--billow` | `.0036 .0095` | 横に長い、大きな雲のかたまり。両方を2倍にすると、ちぎれ雲になる |
| 薄い霧 `--wisp` | `.005 .024` | 塊の間をすり抜ける、細いたなびき |
| 水面の筋 `--streaks` | `.0111 .17` | 細く途切れた横の筋。縦を `.06` にすると、大きくゆったりした波になる |
| 岩肌 `--rock` | `.007 .009` | 向きのないごつごつした面。`.004 .03` にすると風紋になる |
| 星 | `.43` | 散らばった点。`.12` にすると漂う粒になる |
| 空の粒子 | `1.1` | 紙目のような細かさ。グラデーションの縞を隠す |
| 雨脚 | `.3 .0056` | 水面の筋を縦にしたもの。速く落とし、わずかに傾ける |

ほかの値は、量と硬さを変えます。

- `feColorMatrix` の最後の行は、`8 0 0 0 -4.3` の `8` が縁の硬さ、`-4.3` が量です。`-3.7` にすると筋が増え、`3` と `-1.5` にすると柔らかくなります。
- 霧の `k3` を大きくすると縁がちぎれ、`k4` を小さくすると霧が減って切れ間が増えます。`numOctaves` を減らすと、細部のないぼけた帯になります。
- 岩肌の `surfaceScale` は凹凸の深さ、`azimuth` は光の向きです。太陽や月のある側から照らします。
- `stitchTiles='stitch'` は左右の端をつなぎます。横に流す素材に使います。岩肌はつながらないので、繰り返さず1枚で面を覆います。SVG の中の `#` は `%23` と書きます。

素材は `mask-composite: intersect` で掛け合わせられます。粒のノイズに縦横の縞を重ねるとビルの窓明かりに、縦に伸ばした筋に水面の筋を重ねると濡れた路面ににじむ灯りになります。

### 層の間に霧を流す

山と山の間に霧を1枚ずつ挟むと、重なった形の間に距離が生まれます。`mask` で霧の形に切り抜いた帯を、模様一枚分だけ左へはみ出させ、ちょうど一枚分だけ右へ動かします。始めと終わりが同じ絵になるので、継ぎ目が見えません。塊と薄い霧を違う速さで重ねると、形が変わり続けて見えます。

```css
@layer design {
  [data-design='kasumi'] .scene > i:is(:nth-child(1), :nth-child(4), :nth-child(6), :nth-child(10), :nth-child(12), :nth-child(16))::before,
  [data-design='kasumi'] .scene > i:is(:nth-child(1), :nth-child(4), :nth-child(6), :nth-child(10), :nth-child(12), :nth-child(16))::after {
    inset-inline: calc(var(--tile) * -1) 0;
    background: var(--mist);
    mask: var(--weave) var(--shift, 0) 0 / var(--tile) 100% repeat-x;
    content: '';
  }

  [data-design='kasumi'] .scene > i:nth-child(4) { inset-block-end: calc(var(--shore) + var(--rise) * .1); block-size: calc(var(--rise) * .54); opacity: .74; --tile: 1100px; --pace: 84s; }
  [data-design='kasumi'] .scene > i:nth-child(10) { inset-block-end: calc(var(--shore) - var(--rise) * .08); block-size: calc(var(--rise) * .3); opacity: .9; --tile: 1500px; --pace: 52s; --shift: 260px; }

  @media (prefers-reduced-motion: no-preference) {
    [data-design='kasumi'] .scene > i:is(:nth-child(1), :nth-child(4), :nth-child(6), :nth-child(10), :nth-child(12), :nth-child(16))::before {
      animation: kasumi-flow var(--pace) linear infinite;
    }

    [data-design='kasumi'] .scene > i:is(:nth-child(1), :nth-child(4), :nth-child(6), :nth-child(10), :nth-child(12), :nth-child(16))::after {
      animation: kasumi-flow calc(var(--pace) * .68) linear infinite;
    }

    @keyframes kasumi-flow { to { transform: translate3d(var(--tile), 0, 0); } }
  }
}
```

`--pace` は一枚分を流れる秒数です。遠い雲は 240 秒、足元の霧は 38 秒で、手前ほど速く流れます。`opacity` は濃さです。霧が濃すぎて形が消えたら、まず手前の層から下げます。

### 色のある絵を描き、葉を舞わせる

ここまでの `mask` は一色の形に向きます。紅葉や花のように何色も使う絵は、色つきの SVG をそのまま背景にします。部品を `<symbol>` に1つ描き、`<use>` で向き、大きさ、`fill` を変えて並べると、木の葉も枝も同じ1枚から作れます。

舞い落ちる葉は、二通りを重ねます。散らした絵を敷き詰めて縦に流す層が遠くの葉になり、1枚ずつ回りながら落ちる葉が手前の主役になります。次は「霞」の複製に足す例です。手前の霧（16）を葉の流れに替え、使っていない 14 の疑似要素を大きな葉にします。

```css
@layer tokens {
  [data-design='kasumi'] {
    --leaves: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='620' height='620'><symbol id='l' viewBox='-72 -105 144 170'><path d='M0 10L-6 23L-9 22L-10 26L-14 25L-18 30L-28 36L-25 25L-21 20L-22 16L-19 14L-21 12L-34 15L-39 18L-43 12L-53 14L-71 10L-55 1L-45 0L-43 -6L-37 -5L-23 -7L-43 -20L-50 -22L-48 -30L-59 -38L-70 -59L-48 -51L-38 -42L-31 -46L-27 -39L-9 -22L-14 -52L-17 -60L-9 -64L-10 -78L0 -104L10 -78L9 -64L17 -60L14 -52L11 -21L27 -39L31 -46L38 -42L48 -51L70 -59L59 -38L48 -30L50 -22L43 -20L23 -6L37 -5L43 -6L45 0L55 1L71 10L53 14L43 12L39 18L34 15L21 12L19 14L22 16L21 20L25 25L28 36L18 30L14 25L10 26L9 22L6 21L4 62L-1 63L-5 12Z'/></symbol><use href='%23l' width='22' height='26' fill='%23c22d18' transform='translate(40 70)rotate(20 11 13)'/><use href='%23l' width='22' height='26' fill='%23e8741f' transform='translate(250 30)rotate(200 11 13)'/><use href='%23l' width='22' height='26' fill='%23f0ac2c' transform='translate(440 120)rotate(100 11 13)'/><use href='%23l' width='22' height='26' fill='%23bd2b18' transform='translate(150 260)rotate(310 11 13)'/><use href='%23l' width='22' height='26' fill='%23f0ac2c' transform='translate(60 440)rotate(160 11 13)'/><use href='%23l' width='22' height='26' fill='%23e8741f' transform='translate(350 380)rotate(50 11 13)'/><use href='%23l' width='22' height='26' fill='%23c22d18' transform='translate(540 500)rotate(250 11 13)'/></svg>");
    --leaf: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='-72 -105 144 170'><path fill='%23d9501a' d='M0 10L-6 23L-9 22L-10 26L-14 25L-18 30L-28 36L-25 25L-21 20L-22 16L-19 14L-21 12L-34 15L-39 18L-43 12L-53 14L-71 10L-55 1L-45 0L-43 -6L-37 -5L-23 -7L-43 -20L-50 -22L-48 -30L-59 -38L-70 -59L-48 -51L-38 -42L-31 -46L-27 -39L-9 -22L-14 -52L-17 -60L-9 -64L-10 -78L0 -104L10 -78L9 -64L17 -60L14 -52L11 -21L27 -39L31 -46L38 -42L48 -51L70 -59L59 -38L48 -30L50 -22L43 -20L23 -6L37 -5L43 -6L45 0L55 1L71 10L53 14L43 12L39 18L34 15L21 12L19 14L22 16L21 20L25 25L28 36L18 30L14 25L10 26L9 22L6 21L4 62L-1 63L-5 12Z'/></svg>");
  }
}

@layer design {
  [data-design='kasumi'] .scene > i:nth-child(16) {
    inset: 0;
    inline-size: auto;
    block-size: auto;
    overflow: clip;
    opacity: 1;
    /* 文字の右と下にだけ葉を見せる */
    mask:
      linear-gradient(90deg, transparent calc(var(--gutter) + var(--copy)), black calc(var(--gutter) + var(--copy) + 6rem)),
      linear-gradient(transparent 26rem, black 32rem);
  }

  [data-design='kasumi'] .scene > i:nth-child(16)::before,
  [data-design='kasumi'] .scene > i:nth-child(16)::after {
    inset: calc(var(--fall) * -1) 0 0 calc(var(--fall) * -1);
    background: var(--leaves) 0 0 / var(--fall) var(--fall);
    mask: none;
    content: '';
  }

  [data-design='kasumi'] .scene > i:nth-child(16)::before { --fall: 420px; --drift: 0px; opacity: .7; }
  [data-design='kasumi'] .scene > i:nth-child(16)::after { --fall: 760px; --drift: 760px; }

  [data-design='kasumi'] .scene > i:nth-child(14)::before,
  [data-design='kasumi'] .scene > i:nth-child(14)::after {
    inset: 70% auto auto 62%;
    inline-size: clamp(1.8rem, 3vi, 3.2rem);
    aspect-ratio: 144 / 170;
    transform: rotate(24deg);
    background: var(--leaf) center / contain no-repeat;
    content: '';
  }

  [data-design='kasumi'] .scene > i:nth-child(14)::after { inset: 78% auto auto 82%; transform: rotate(-50deg) scale(.7); }

  @media (prefers-reduced-motion: no-preference) {
    [data-design='kasumi'] .scene > i:nth-child(16)::before { animation: kasumi-fall 34s linear infinite; }
    [data-design='kasumi'] .scene > i:nth-child(16)::after { animation: kasumi-fall 41s linear infinite; }
    [data-design='kasumi'] .scene > i:nth-child(14)::before { animation: kasumi-tumble 13s linear -5s infinite; }
    [data-design='kasumi'] .scene > i:nth-child(14)::after { animation: kasumi-tumble 17s linear -11s infinite; }

    @keyframes kasumi-fall { to { transform: translate3d(var(--drift), var(--fall), 0); } }
    @keyframes kasumi-tumble {
      from { transform: translate3d(3rem, -36svh, 0) rotate(0) rotateY(0); opacity: 0; }
      8% { opacity: 1; }
      30% { transform: translate3d(-2rem, -20svh, 0) rotate(110deg) rotateY(62deg); }
      55% { transform: translate3d(1.5rem, 4svh, 0) rotate(190deg) rotateY(-30deg); }
      80% { transform: translate3d(-3.5rem, 24svh, 0) rotate(300deg) rotateY(55deg); opacity: 1; }
      to { transform: translate3d(-1rem, 42svh, 0) rotate(390deg) rotateY(0); opacity: 0; }
    }
  }
}
```

流す絵は、部品を端に掛からないように散らし、ちょうど1枚分（`--fall`）動かすと継ぎ目が見えません。花びらや雪は、`<symbol>` の中の形と色、落ちる秒数を替えます。

`mask`、`filter`、`opacity` を付けた層では、疑似要素も一緒に切り抜かれたり薄くなったりし、`z-index` を上げてもその層の外には出られません。上の 14 のように、何も掛かっていない層に置きます。

### 水面に景色と光を映す

水が水に見えるのは、まわりを映しているからです。岸に近いほど空の明るい色を、手前ほど深い色を置きます。そこに山を逆さに映し、`--ripple` の筋で崩します。

```css
@layer design {
  [data-design='kasumi'] .scene > i:nth-child(8) {
    inset-block-end: 0;
    block-size: var(--shore);
    overflow: clip;
    background:
      radial-gradient(ellipse 17% 118% at var(--light-x) 0%, var(--halo), transparent),
      linear-gradient(var(--horizon), var(--lake) 62%, color-mix(in srgb, var(--lake), var(--canvas)));
  }

  [data-design='kasumi'] .scene > i:nth-child(8)::before {
    inset-block: 0 auto;
    block-size: calc(var(--rise) * .56);
    transform: scaleY(-1);
    background: linear-gradient(transparent, color-mix(in srgb, var(--ridge-3) 85%, transparent) 90%);
    mask: var(--second) 0 0 / 100% 100%, var(--ripple) 0 0 / 700px 100%;
    mask-composite: intersect;
    content: '';
  }
}
```

光の道は、同じ筋を2枚重ね、大きさを変えて逆向きに滑らせます。重なりが絶えず変わるので、きらめいて見えます。

```css
@layer design {
  [data-design='kasumi'] .scene > i:nth-child(9)::before,
  [data-design='kasumi'] .scene > i:nth-child(9)::after {
    inset-inline: -600px;
    background: linear-gradient(var(--glint) 40%, color-mix(in srgb, var(--glint), var(--halo)));
    mask: var(--streaks) 0 0 / 600px 100% repeat-x;
    content: '';
  }

  [data-design='kasumi'] .scene > i:nth-child(9)::after {
    mask-position: 210px 0;
    mask-size: 600px 73%;
    mask-repeat: repeat;
    opacity: .75;
  }

  @media (prefers-reduced-motion: no-preference) {
    [data-design='kasumi'] .scene > i:nth-child(9)::before { --tile: 600px; animation: kasumi-flow 27s linear infinite; }
    [data-design='kasumi'] .scene > i:nth-child(9)::after { --tile: -600px; animation: kasumi-flow 33s linear infinite; }
  }
}
```

`--glint` を強い白にすると晴れた朝、`--halo` に近づけると夕暮れになります。濡れた路面なら、灯りの映り込みを縦に長く伸ばします。砂や雪なら山の映り込みを消し、風紋を置いて、光の側だけ明るくします。

### 絵の端を溶かし、文字の場所を静かにする

絵の上下を `--canvas` に溶かすと、額縁のない風景になり、下の記事へ自然に続きます。薄い粒子は、空のグラデーションに出る色の縞を隠します。文字の後ろには `--canvas` の色を柔らかく敷き、左右の端は少し沈めて、目を光へ導きます。

```css
@layer design {
  [data-design='kasumi'] .scene::after {
    background:
      linear-gradient(var(--canvas), transparent 17%),
      linear-gradient(to top, var(--canvas), color-mix(in srgb, var(--canvas) 55%, transparent) calc(var(--shore) * .12), transparent calc(var(--shore) * .36)),
      url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='f' x='0' y='0' width='1' height='1' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='1' seed='2' stitchTiles='stitch'/><feColorMatrix values='0 4 0 0 -1.5 0 4 0 0 -1.5 0 4 0 0 -1.5 0 0 0 0 .026'/></filter><rect width='256' height='256' filter='url(%23f)'/></svg>");
    content: '';
  }

  [data-design='kasumi'] .scene > i:nth-child(14) {
    inset-block: 0;
    block-size: auto;
    background:
      radial-gradient(ellipse calc(var(--copy) * .8) 19rem at calc(var(--gutter) + var(--copy) * .52) 14rem, color-mix(in srgb, var(--canvas) var(--calm), transparent) 40%, transparent),
      radial-gradient(ellipse 72% 90% at var(--light-x) 60%, transparent 40%, color-mix(in srgb, var(--canvas) var(--hush), transparent));
  }

  [data-design='kasumi'] .hero .lede {
    position: relative;
    inline-size: fit-content;
  }

  /* The paragraph carries its own calm patch: it grows with the text and deepens as the lines reach the mountains. */
  [data-design='kasumi'] .hero .lede::before {
    position: absolute;
    z-index: -1;
    inset: -3.5rem -3.5rem -1.2rem;
    border-radius: 2rem;
    background: linear-gradient(
      color-mix(in srgb, var(--canvas) calc(var(--calm) * .5), transparent) 5rem,
      color-mix(in srgb, var(--canvas) calc(var(--calm) * 1.4), transparent) 11rem);
    filter: blur(1.4rem);
    content: '';
    pointer-events: none;
  }
}
```

`--calm` は文字の後ろの静けさ、`--hush` は端の沈み方です。紹介文には、文の幅と行数に合わせて広がる `::before` も敷きます。短い文では絵をほとんど変えず、長い文が山や霧に届くと下の行ほど濃くなります。星や雨のように全面へ広がるものは、`mask` で文字の列だけ薄くします。電線や枝のような手前のものは、画面の外から始めるか、`mask` で端を溶かします。途中で切れると、貼り付けた絵に見えます。

### 開幕を付け、夜を描く

文字は最初から見せ、景色だけをあとから現します。先に文字だけが描かれるので、ノイズの描画に時間がかかっても、読み始めを待たせません。手前の木が霧の中に立ち、奥から山が現れ、最後に光が昇ります。

```css
@layer design {
  @media (prefers-reduced-motion: no-preference) {
    [data-design='kasumi'] .scene { animation: kasumi-appear .8s ease-out 60ms backwards; }

    [data-design='kasumi'] .scene > i:is(:nth-child(3), :nth-child(5), :nth-child(7), :nth-child(11)) {
      animation: kasumi-emerge calc(2.9s - var(--i) * .12s) var(--ease-expo) calc((11 - var(--i)) * 70ms) backwards;
    }

    [data-design='kasumi'] .scene > i:nth-child(2)::after { animation: kasumi-ascend 3.6s cubic-bezier(.17, .72, .22, 1) backwards; }

    @keyframes kasumi-emerge { from { opacity: 0; transform: translateY(calc(var(--rise) * .09)); } }
    @keyframes kasumi-ascend { from { opacity: 0; transform: translateY(calc(var(--rise) * .42)); } 45% { opacity: 1; } }
    @keyframes kasumi-appear { from { visibility: hidden; opacity: 0; } }
  }
}
```

明暗は別の時刻として描きます。「霞」の夜は、色に加えて、月の模様と星を足し、水面の筋を弱め、端を深く沈めます。昼の色をそのまま暗くした絵にはなりません。値は `style.css` の「朝」と「夜」を見比べてください。

位置を決めるときも動かすときも、「霞」では `inset` と `transform` を使います。同じ要素に `translate` と `transform` を併用した試作では、ビルド時に CSS を圧縮する処理で両者がまとめられ、配置が崩れました。開幕と流れを重ねたいときは、開幕を層に、流れをその中の疑似要素に掛けると、それぞれを調整できます。

### 平たく見えたら、上から順に直す

| 見え方 | 足りないもの | 直すところ |
| :--- | :--- | :--- |
| 切り紙や積み木に見える | 輪郭の細かさ | 中くらいの起伏と細かな乱れを足す。同じ形の繰り返しを崩す |
| 形が一枚の板に貼り付いている | 層の間の空気 | 足元を溶かし、間に霧を挟む。遠い層を空の色へ近づける |
| 面がつるりとしている。手前が黒い板に見える | 質感 | 岩肌、筋、粒子をノイズで重ねる。波線や等間隔の縞は、ノイズの筋に替える |
| 光だけが浮いている | まわりへの照り返し | 空、稜線の縁、近い面、水面にも光の色を回す |

### 無操作で撮って並べ、一枚の絵として見る

開発サーバーを起動したまま、次を `starter/look.mjs` に保存して `node look.mjs` を実行します。ページごとに新しいタブで URL を直接開き、開幕が終わってから、明暗と2つの幅で数秒おきに撮ります。リンクをたどって撮ると、ページ切り替えの途中で前の画面の文字が重なって写ります。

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

1. `look/` の画像を1枚ずつ開いて見ます。文字の重なりや欠けがなければ、[「霞」のトップ](samples/kasumi/preview-front.webp)と並べます。同じ棚に飾れる絵でしょうか。見劣りするなら、上の表の順に直して撮り直します。
2. 表示された数値は、撮った3回で最も読みにくい所のコントラストです。4.5 を下回ったら、`--calm` を上げるか、文字の後ろの絵を静かにします。葉のように時々しか文字の後ろを通らないものがあれば、`shot <= 3` を増やして一巡ぶん測ります。
3. 動きを減らす設定と、記事も写真もない扉（`npm run dev:minimal`）でも、文字と操作を含む完成した画面が見えるか確かめます。 [画面の確認項目](DESIGN-SYSTEM.md#自動監査とブラウザでの視覚批評)

見終えたら `look.mjs` と `look/` は不要です。

## 技法 1 — 開幕のコレオグラフィ

トップのヒーローを、罫線 → 見出し → 導入文 → 操作の順に、短いスタッガーで開きます。`both` または `backwards` の fill-mode を使い、開始前の状態が一瞬見えるちらつきを防ぎます。

### 建築的なマスク開示と罫線の伸長

`kenchiku` では、見出しを `clip-path: inset(0 0 100% 0)` から `inset(0)` へ下から開き、ヒーローの 1px 罫線を左から `scaleX(0 → 1)` で引きます。

```css
@layer design {
  @media (prefers-reduced-motion: no-preference) {
    [data-design='kenchiku'] .hero::before {
      transform-origin: left;
      animation: kenchiku-draw 800ms var(--ease-expo, cubic-bezier(.16, 1, .3, 1)) both;
    }

    [data-design='kenchiku'] .hero h1 {
      animation: kenchiku-curtain 720ms var(--ease-expo) both;
    }

    [data-design='kenchiku'] .hero .lede,
    [data-design='kenchiku'] .hero-actions {
      animation: kenchiku-rise 640ms var(--ease-expo) 120ms both;
    }

    [data-design='kenchiku'] .hero-actions { animation-delay: 220ms; }
    [data-design='kenchiku'] .hero-actions:focus-within { animation: none; }

    @keyframes kenchiku-draw {
      from { transform: scaleX(0); }
      to { transform: scaleX(1); }
    }

    @keyframes kenchiku-curtain {
      from { clip-path: inset(0 0 100% 0); transform: translateY(.85rem); opacity: 0; }
      to { clip-path: inset(0); transform: none; opacity: 1; }
    }

    @keyframes kenchiku-rise {
      from { transform: translateY(.6rem); opacity: 0; }
      to { transform: none; opacity: 1; }
    }
  }
}
```

`.hero-actions:focus-within { animation: none; }` は、開幕中にキーボードで操作へ入っても、ボタンが透明のまま取り残されないための保険です。

### 和紙のフォーカスイン

`shosai` は見出しを `filter: blur(4px)` から `blur(0)` へ、罫線を中央から `scaleX(0 → 1)` で広げ、墨がにじんで定まる印象にします。

```css
@layer design {
  @media (prefers-reduced-motion: no-preference) {
    [data-design='shosai'] .hero-copy::before {
      transform-origin: center;
      animation: shosai-cover-rule 780ms var(--ease-expo) both;
    }

    [data-design='shosai'] .hero h1 { animation: shosai-cover-ink 880ms var(--ease-expo) both; }

    @keyframes shosai-cover-rule {
      from { transform: scaleX(0); }
      to { transform: scaleX(1); }
    }

    @keyframes shosai-cover-ink {
      from { opacity: 0; filter: blur(4px); transform: translateY(.65rem); }
      to { opacity: 1; filter: blur(0); transform: none; }
    }
  }
}
```

### 他の作例の開幕

| 作例 | 開幕の動き |
| :--- | :--- |
| `shinbun` | 罫線が左から `scaleX` で伸び（760ms）、見出しは `clip-path` で開き、導入文と操作が 120ms・220ms 遅れて上がる |
| `garou` | 見出しを `clip-path` で開示（960ms）。導入文と操作は 180ms・300ms 遅れて静かに上がる |
| `kuro` | 見出しだけを `@supports (clip-path: inset(0))` の中で 750ms・80ms 遅れで開示する |
| `tech-docs` | 見出し・導入文・操作を 0 / 90 / 160ms の遅れで 460ms の短いフェードアップにする。仕様書らしく控えめ |

## 技法 2 — スクロール連動の映画的奥行き

Scroll-Driven Animations で、読者のスクロール位置に動きを結び付けます。次の3つの決まりを守ります。

1. `animation-timeline` と `animation-range` は、**必ず `animation` ショートハンドの後**に書きます。ショートハンドが `animation-timeline` を初期値に戻すためです。
2. ビューポートへの出入りを使うときは `@supports ((animation-timeline: view()) and (animation-range: entry))`、ページ全体のスクロールを使うときは `@supports (animation-timeline: scroll())` で囲みます。`animation-timeline` だけを検査すると、`animation-range` に未対応のブラウザで動きが崩れます。
3. 外側に `@media (prefers-reduced-motion: no-preference)` を重ねます。`tools/visual-audit.mjs` は、この2条件のどちらかが欠けた `animation-timeline` をエラーにします。

タイムラインは `var(--<名前>-timeline, view(block))` のようにカスタムプロパティ経由で指定します。

### 共通のカーテン開示

`starter/src/styles/motion.css` の `.reveal-in` は、画面に入る前半（`entry 0% entry 45%`）で、下から 1.5rem 持ち上がりながら下端のマスクを開きます。透明度は変えないので、途中で止まっても文字は薄くなりません。

```css
@layer motion {
  @media (prefers-reduced-motion: no-preference) {
    @supports ((animation-timeline: view()) and (animation-range: entry)) {
      .reveal-in {
        animation: reveal-in linear both;
        animation-timeline: var(--reveal-in-timeline, view(block));
        animation-range: entry 0% entry 45%;
      }

      @keyframes reveal-in {
        from {
          transform: translateY(1.5rem);
          clip-path: inset(0 0 12% 0);
        }
        to {
          transform: translateY(0);
          clip-path: inset(0 0 0 0);
        }
      }
    }
  }
}
```

読書進捗の細い線（`.reading-progress`）も同じ流儀です。`@supports (animation-timeline: scroll())` の中で `animation: reading-progress linear both;` の後に `animation-timeline: var(--reading-progress-timeline, scroll(root block));` を置き、`scaleX(0 → 1)` で進捗を示します。

### 偶奇列の多層パララックス（`garou`）

広い画面の2列で、奇数列と偶数列に別の移動量を与え、美術館を歩くような奥行きを作ります。最後の1点が中央に座る奇数件のカードは除外します。

```css
@layer design {
  @media (prefers-reduced-motion: no-preference) {
    @supports ((animation-timeline: view()) and (animation-range: entry)) {
      @container cards (min-width: 44rem) {
        [data-design='garou'] .card:nth-child(odd):not(:last-child:nth-child(odd)) { --garou-shift: 1.5rem; }
        [data-design='garou'] .card:nth-child(even) { --garou-shift: 3.25rem; }

        [data-design='garou'] .card:not(:last-child:nth-child(odd)) {
          animation: garou-museum-walk linear both;
          animation-timeline: var(--garou-view-timeline, view(block));
          animation-range: entry 0% exit 100%;
        }
      }

      @keyframes garou-museum-walk {
        from { transform: translateY(var(--garou-shift)); }
        to { transform: translateY(calc(var(--garou-shift) * -.5)); }
      }
    }
  }
}
```

同じ作例の `.card > img`、`.document-image`、`.gallery img` には、`clip-path: inset(8% 0 0 0)` から `inset(0)` へ開く額装の入場（`garou-artwork-reveal`）も付いています。

### 写真のスクロール・パララックス（`shinbun`・`kuro`・`kenchiku`）

- `shinbun` は写真を `scale(1.1)` に拡大し、`translateY(-4% → 4%)` で動かします。拡大で枠からはみ出さないよう、`clip-path` の `inset()` を `--shinbun-photo-crop: calc(5% / 1.1)` で補正し、`animation-range: entry 0% exit 100%` で通過中ずっと動かします。
- `kuro` は詳細ページの画像とギャラリーに `kuro-image-depth`（`scale(1.1) translateY(-3%)` → `scale(1) translateY(2%)`、範囲は `entry 0% cover 55%`）を使います。
- `kenchiku` は `kenchiku-image-focus`（`scale(1.06)` と `clip-path: inset(4% 0)` から静かに焦点が合う）を、範囲 `entry 0% cover 38%` で使います。

### スクロール連動のガラスヘッダー（`kuro`）

ページ全体のスクロールの先頭 160px で、ヘッダーの背景の濃度、ぼかし、下罫線の色を連続的に変えます。

```css
@layer design {
  @media (prefers-reduced-motion: no-preference) {
    @supports ((animation-timeline: scroll()) and (animation-range: 0px 160px)) {
      [data-design='kuro'] .site-header {
        animation: kuro-header-scroll linear both;
        animation-timeline: var(--kuro-header-timeline, scroll(root block));
        animation-range: 0px 160px;
      }

      @keyframes kuro-header-scroll {
        from {
          background-color: color-mix(in oklch, var(--canvas) 88%, transparent);
          backdrop-filter: blur(18px) saturate(1.5);
          border-block-end-color: var(--line);
        }
        to {
          background-color: color-mix(in oklch, var(--canvas) 97%, transparent);
          backdrop-filter: blur(26px) saturate(1.65);
          border-block-end-color: color-mix(in oklch, var(--accent) 42%, var(--line));
        }
      }
    }
  }
}
```

### 読み途中で止まっても読める

`shosai` の `shosai-ink-settle` は、カードの画像と引用を墨が乗るように現します。このとき `opacity` ではなく、登録したカスタムプロパティ `--shosai-ink-opacity`（`.12 → 1`）を画像だけに適用し、**本文は常に不透明**に保ちます。読者がスクロールの途中で止まっても、文字は薄くなりません。`shinbun` の引用と `tech-docs` のコード・表も、`transform` だけを動かし、文字を透明にしません。

## 技法 3 — 触れた瞬間の魔力

### `:has()` のシブリング・スポットライト

カードの1枚にホバーかフォーカスがあるとき、**ほかのカード**を沈めて、選んだ1件に光を当てます。JavaScript は不要で、キーボードの `:focus-within` でも同じ効果になります。下の表にある6作例がこの構造を使います。

```css
@layer design {
  @media (prefers-reduced-motion: no-preference) {
    [data-design='kenchiku'] .card > img {
      transition: opacity 260ms var(--ease-expo), filter 220ms ease, object-view-box 280ms var(--ease-expo);
    }

    [data-design='kenchiku'] .card-grid:has(> .card:is(:hover, :focus-within))
      > .card:not(:is(:hover, :focus-within)) {
      border-block-end-color: color-mix(in oklch, var(--line) 45%, transparent);
      & > img { opacity: .45; }
    }
  }
}
```

沈める強さは作例ごとに違います。

| 作例 | 沈める対象と強さ |
| :--- | :--- |
| `kenchiku` | 写真の `opacity: .45` と下罫線を薄くする。選んだ写真は `object-view-box` で 1.7% 内側へ寄る |
| `shosai` | 写真を `filter: opacity(.52)` にし、罫線色を弱める。選んだ写真は `clip-path` と `scale(1.04)` でわずかに寄る |
| `shinbun` | 写真を `opacity: .5` にし、見出しリンクを `--muted` へ。選んだ見出しは `--accent` |
| `kuro` | 写真を `opacity: .52`、罫線色を弱める。`@supports selector(:has(.card:focus-within))` で囲う |
| `garou` | 写真を `opacity: .36` と `saturate(.72)` に落とし、選んだ1点は持ち上げて影を落とす |
| `tech-docs` | 写真を `opacity: .58` にし、上罫線を弱める。`@supports selector(:has(.card:focus-within))` で囲う |

`:has()` に未対応の環境では、ホバーしたカード自身の変化だけが残り、ほかのカードは変わりません。

### `@property` で動かす光

`@property` を登録すると、角度やパーセントのカスタムプロパティをアニメーションできます。kit では `@property` をスタイルシートの最上位に置きます（`tools/visual-audit.mjs` は、最上位の登録とその `syntax`・`inherits`・`initial-value` をレイヤー外でも許可します）。`kuro` と `tech-docs` は動きの部分を `@supports at-rule(@property)` で囲みます。

**回転するエッジ光（`kuro`）**: カードの 1px の枠線にだけ円錐グラデーションを乗せ、マスクで中をくり抜き、ホバー中に角度を回します。

```css
@property --kuro-angle {
  syntax: '<angle>';
  inherits: false;
  initial-value: 120deg;
}

@layer design {
  @media (prefers-reduced-motion: no-preference) {
    @supports (background: conic-gradient(from 120deg, transparent, white)) and (mask-composite: exclude) {
      [data-design='kuro'] .card { position: relative; }

      [data-design='kuro'] .card::before {
        position: absolute;
        z-index: 2;
        inset: 0;
        border-radius: inherit;
        padding: 1px;
        background: conic-gradient(
          from var(--kuro-angle, 120deg),
          transparent 62%,
          var(--accent) 78%,
          color-mix(in oklch, var(--accent) 40%, white) 84%,
          transparent 94%
        );
        mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
        mask-composite: exclude;
        opacity: 0;
        transition: opacity 280ms ease;
        content: '';
        pointer-events: none;
      }

      [data-design='kuro'] .card:is(:hover, :focus-within)::before { opacity: 1; }

      @supports at-rule(@property) {
        [data-design='kuro'] .card:is(:hover, :focus-within)::before {
          animation: kuro-edge-spin 3.6s linear infinite;
        }

        @keyframes kuro-edge-spin {
          to { --kuro-angle: 480deg; }
        }
      }
    }
  }
}
```

**呼吸する環境光（`kuro`）**: `@property --kuro-glow`（`<percentage>`、初期値 `88%`）を、ヒーローの背景の放射グラデーションの中心位置（`radial-gradient(ellipse at var(--kuro-glow, 88%) 5%, ...)`）に使います。`kuro-ambient-light`（`80% ⇄ 95%`、10 秒、`ease-in-out infinite alternate`）で往復させ、光がゆっくり呼吸します。

**コードブロックの光沢（`tech-docs`）**: `@property --docs-sheen`（`<percentage>`、初期値 `-30%`）を、`pre` の上端 2px のグラデーションの位置に使い、ホバーかフォーカスで `130%` へ `620ms` で走らせます。

```css
@property --docs-sheen {
  syntax: '<percentage>';
  inherits: false;
  initial-value: -30%;
}

@layer design {
  @media (prefers-reduced-motion: no-preference) {
    @supports at-rule(@property) {
      [data-design='tech-docs'] .prose pre {
        background-image: linear-gradient(
          90deg,
          transparent calc(var(--docs-sheen) - 20%),
          color-mix(in oklch, var(--accent) 42%, var(--surface)) var(--docs-sheen),
          transparent calc(var(--docs-sheen) + 20%)
        );
        background-position: top;
        background-repeat: no-repeat;
        background-size: 100% 2px;
        transition: --docs-sheen 620ms var(--ease-expo), border-color 180ms ease;
      }

      [data-design='tech-docs'] .prose pre:is(:hover, :focus-within) { --docs-sheen: 130%; }
    }
  }
}
```

### 伸びるレールと筆運びの下線

- `tech-docs` のカードは、左端の 3px のレールを `transform: scaleY(0)`（`transform-origin: top`）から `scaleY(1)` へ 240ms で伸ばし、見出しを `translateX(.25rem)` 動かします。
- `kenchiku` のナビゲーションと主ボタンは、`::after` の 1px 罫を `scaleX(0)`（`transform-origin: left`）から `scaleX(1)` へ 240ms で引きます。
- どちらも `:hover` と `:focus-visible`（または `:focus-within`）の両方に同じ変化を与えます。

## 技法 4 — ページ遷移の連続性

Cross-Document View Transitions は、MPA（通常のページ遷移）のまま、一覧のカードから詳細へ画像と見出しをつなげて見せます。`starter/src/styles/motion.css` の実装です。

```css
@layer motion {
  @media (prefers-reduced-motion: no-preference) {
    @view-transition { navigation: auto; }

    :where(.card-title, .document-header h1) {
      view-transition-name: var(--article-title-transition, none);
    }

    :where(.card > img, .document-image) {
      view-transition-name: var(--article-image-transition, none);
    }

    ::view-transition-group(*) {
      animation-duration: 420ms;
      animation-timing-function: cubic-bezier(.16, 1, .3, 1);
    }
  }
}
```

名前そのものは CSS ではなく Astro のコンポーネントが決めます。`starter/src/lib/sorus-design.ts` の `viewTransitionId()` が `sorus-<prefix>-<slug>` 形式の識別子を作り、[`ArticleCard.astro`](starter/src/components/ArticleCard.astro) が一覧カードの `<img>` に `--article-image-transition`、見出しに `--article-title-transition` を設定します。[`ContentPage.astro`](starter/src/components/ContentPage.astro) は詳細の `.document-image` と `<h1>` に、同じ記事・同じ言語から計算した同じ値を設定します。一覧と詳細で名前が一致すると、画像と見出しが同時にモーフします。

守ること:

- **同じ画面内で `view-transition-name` を重複させない。** 同じ名前が2要素にあると、そのページでは遷移が無効になります。名前を付けるのは `transition` を渡した一覧のカードだけです。同じ記事を別のセクションにも出すときは、片方だけに付けます。
- 下書きプレビューでは名前を付けません（`ContentPage.astro` は `draft` のとき `undefined`）。
- アセットがない記事（アイキャッチなし）には、画像側の名前を付けません。見出しだけがモーフします。
- `@view-transition` は `prefers-reduced-motion: no-preference` の中に置きます。

## 技法 5 — 純 CSS のスクロール連動目次ハイライト

`tech-docs` は、読んでいる見出しに対応する目次の項目を、JavaScript なしで強調します。`scroll-target-group` と `:target-current` に対応するブラウザだけで働き、非対応なら通常の目次のままです。

```css
@layer design {
  @supports selector(:target-current) {
    [data-design='tech-docs'] .toc { scroll-target-group: auto; }

    [data-design='tech-docs'] .toc a:target-current {
      border-inline-start-color: var(--accent);
      background: var(--tint);
      color: var(--accent);
      font-weight: 500;
    }
  }
}
```

強調は罫線の色、背景、文字色で表します。色だけに頼らず、`font-weight` も変えています。文字色は背景に対して 4.5:1 以上を保ちます。

## 技法 6 — 品格を守るモーション設計手順

1. **静止した完成形を先に作る。** 動きを全部消した状態で、本文・操作・色・余白を仕上げます。
2. **主役の仕掛けを選ぶ。** 下の対応表から、骨格に合うものを選びます。同じ要素に複数の動きを重ねるときは、完成した画面で見え方を確かめます。
3. **合成されるプロパティを中心に書く。** `transform`、`opacity`、`clip-path`、`filter` が目安です。大きなぼかしや影の連続的なアニメーションは、小さな面に限ると軽く済みます。
4. **ガードを付ける。** 装飾の動きは `@media (prefers-reduced-motion: no-preference)` の内側に置きます。`@supports` や `var()` の代替値を機能に合わせて使い、非対応の環境にも静止した完成形を用意します（kit の作例はさらに `@layer` の内側に置きます）。
5. **開始状態で取り残さない。** `both` または `backwards` の fill-mode を使い、`opacity: 0` で始めるなら、必ず終端で `1` に戻します。キーボードで入るボタンや入力欄は `:focus-within` で保護します。
6. **実ブラウザで両モードを確認する。** 動きを有効にした状態と `prefers-reduced-motion: reduce` の状態で、開幕の完了、ホバーとフォーカスのスポットライト、スクロールの入場、`opacity: 0` のまま残る要素がないことを見ます。

守ること（壊れる、または kit の監査がエラーにする書き方）:

- 止めたいときは、動きの宣言を `no-preference` の内側にだけ書き、`reduce` では何も動かない状態にします。
- `animation-timeline` を `animation` の前に書かない。
- kit の監査を使う場合、`animation-timeline` は `no-preference` と `@supports (animation-timeline: …)` の両方の内側に置き、`@property` の登録以外は `@layer` の中に書く。

目安（作例の個性に合わせて変えてかまいません）:

- 弾む、揺れる、回り続けるなどの動きは、酔いやすいので控えめにする。ホバー時の移動は小さく抑えます。
- 動きの代わりに色を増やさず、アクセントの役割を決めておく。

### どの作例でどの技法を見られるか

| 技法 | `kenchiku` | `shosai` | `shinbun` | `kuro` | `garou` | `tech-docs` | `kasumi` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0 動く風景 | — | — | — | — | — | — | 山あいの湖、流れる霧、朝日と満月 |
| 1 開幕（`clip-path`・罫線の伸長・ぼかし） | ✓ | ✓ | ✓ | ✓ | ✓ | 控えめなフェードアップ | 風景の開幕（技法 0） |
| 2 スクロールの奥行き（`view()`） | 写真の焦点 | 墨のにじみ | 写真のパン・引用 | 写真の奥行き | 偶奇列の歩行・額装 | コード・表・引用 | — |
| 2 スクロールの奥行き（`scroll()`） | 読書進捗（共通） | 読書進捗（共通） | 読書進捗（共通） | ヘッダー凝縮・読書進捗（グラデーション） | 読書進捗（共通） | 読書進捗（共通） | 読書進捗（共通） |
| 3 `:has()` スポットライト | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| 3 `@property` の光 | — | 墨の濃度 | — | 回転エッジ・環境光 | — | コードの光沢 | — |
| 3 レール・下線 | 精密スライド下線 | — | — | — | — | 左レール | — |
| 4 画像と見出しのモーフ | ✓（共通） | ✓（共通） | ✓（共通） | ✓（共通） | ✓（共通） | ✓（共通） | ✓（共通） |
| 5 スクロール連動目次 | — | — | — | — | — | ✓ | — |

## 確認コマンド

```sh
node tools/visual-audit.mjs
```

ルートで実行すると、配色トークン、`@layer`、`@view-transition` と `animation-timeline` のガード、7作例 × 2フィクスチャの全14組のビルドを検査します。1作例だけ確認するときは `--sample <slug>`、ビルドを省くときは `--css-only` を付けます。表示の確認は実ブラウザを使い、1440px と 390px、Light と Dark、動きの有効と軽減の両方で行います。
