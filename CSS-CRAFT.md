# CSS-CRAFT.md — 純 CSS で動きと光をつくる手引き

SORUS ヘッドレス制作キットの7作例で使う、純 CSS の動き・光・奥行きの技法集です。開いたまま動き続ける風景から、表示直後やスクロール、ホバー、ページ遷移で動く演出まで扱います。 [作例ギャラリー](README.md#デザインを選ぶ7つの作例)

港のコードはこの手引きの作例です。ほかのコードは共通 CSS と各作例の `style.css` の抜粋です。作例のルールは `@layer design` に置き、共通の動きを上書きするときは `@layer motion`、`@property` の登録はスタイルシートの最上位を使います。別の作例に移すときは、対象の `data-design` と参照するトークンを揃えます。共通の入場（`.reveal-in`）、読書進捗、View Transitions は共通 CSS にあります。 [共通のモーション CSS](starter/src/styles/motion.css)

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

まず、サイトの題材から一枚の絵を思い浮かべます。何が見え、どこから光が来て、どこに文字を置けるでしょうか。「霞」なら、左に静かな空、右に朝日か満月、その下に山と湖があります。手前の霧が遠くの雲より速く流れるので、湖までの距離が伝わります。 [動く「霞」の作例](samples/kasumi/)・[実装](samples/kasumi/style.css)

奥の空から手前へ絵を重ね、遠いものほど空の色に近づけます。ぼかしたグラデーションだけでは、何を見ているか伝わりません。まず輪郭で何の風景かを伝え、ぼかしは光や空気の境に使います。

| 題材 | 奥から手前へ | 文字を置くところ |
| :--- | :--- | :--- |
| 雨の夜の街 | 雲 → 遠いビル → 街灯 → 路面の反射 → 手前の雨 | 灯りの少ない壁 |
| 深海 | 水の色 → 遠くの魚 → 岩棚 → 海藻 → 漂う粒 | 開けた水の中 |
| 紅葉の庭 | 空 → 淡い木立 → 池 → 枝 → 舞う葉 | 枝の切れ間 |
| 星の降る砂漠 | 星 → 遠い砂丘 → 砂の筋 → 手前の岩 | 地平線の上の静かな空 |

以下は朝と夜の港を描く例です。選んだ作例の `style.css` に順に貼り、`harbor` を作例のスラッグに置き換えます。すでに風景を描いている作例では、元の風景のルールと差し替えます。キットの扉には、装飾専用の `.scene` に空の `<i>` が並んでいます。`nth-child()` で奥から順に選べるので、HTML の変更は不要です。 [扉の構造](starter/src/components/FrontSections.astro)

### 空と文字の場所を決める

絵を文字の背後に置き、見出しとリンクは最初から表示します。港の例では、左上の空を静かに保つため、左から空色を重ねます。狭い画面ではその覆いを上からかけ、景色を文字の下に見せます。

```css
@layer design {
  [data-design='harbor'] .hero {
    --sky: #f9e6ce;
    --horizon: #ef9d78;
    --far: #a77c78;
    --near: #584454;
    --sea: #a66d75;
    --pier: #322b3f;
    --glow: #fff1bc;
    --cloud: #fff8e6;
    --ink: #38243a;
    --light-x: 74%;
    position: relative;
    isolation: isolate;
    overflow: clip;
    align-content: start;
    align-items: start;
    min-block-size: max(36rem, 76svh);
    padding: clamp(2rem, 6vi, 6rem);
    padding-block-end: 18rem;
    color: var(--ink);
  }

  [data-design='harbor'] .hero-copy { max-inline-size: 28rem; }
  [data-design='harbor'] .hero .lede { color: inherit; }

  [data-design='harbor'] .hero .button {
    border-color: var(--ink);
    background: var(--ink);
    color: var(--sky);
  }

  [data-design='harbor'] .hero .button:hover,
  [data-design='harbor'] .hero .button.secondary {
    background: var(--sky);
    color: var(--ink);
  }

  [data-design='harbor'] .hero .button.secondary:hover {
    background: var(--ink);
    color: var(--sky);
  }

  [data-design='harbor'] .scene {
    display: block;
    position: absolute;
    inset: 0;
    z-index: -1;
    overflow: clip;
    pointer-events: none;
    background: linear-gradient(var(--sky), var(--horizon) 72%);
  }

  [data-design='harbor'] .scene > i { position: absolute; display: block; }

  [data-design='harbor'] .scene::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    background: linear-gradient(105deg, var(--sky) 16%, transparent 68%);
    mask-image: linear-gradient(black 34%, transparent 64%);
  }

  @media (max-width: 42rem) {
    [data-design='harbor'] .hero-with-image { grid-template-columns: minmax(0, 1fr); }
    [data-design='harbor'] .scene::before {
      background: linear-gradient(var(--sky) 25%, transparent 63%);
      mask-image: none;
    }
  }
}
```

### 太陽や月を空に置く

円を切り抜かなくても、中心から色を広げるグラデーションで、輪郭のある円と外ににじむ光を一緒に描けます。`--light-x` が光の横位置です。

```css
@layer design {
  [data-design='harbor'] .scene > i:nth-child(2) {
    inset: 0;
    background: radial-gradient(circle at var(--light-x) 54%,
      var(--glow) 0 2.25rem, transparent 2.3rem),
      radial-gradient(ellipse at var(--light-x) 54%,
        color-mix(in srgb, var(--glow) 62%, transparent), transparent 42%);
  }
}
```

### 建物や稜線を切り抜く

`mask` に SVG を直接書くと、背景の色を輪郭の内側にだけ残せます。以下の `viewBox='0 0 120 44'` は幅 120、高さ 44 の方眼です。左上が `0 0` で、右と下へ行くほど数が増えます。`M` は描き始めの点、`H` と `V` は横と縦、`L` は次の点までの直線、`Z` は始点に戻って形を閉じます。`V13` を `V8` にすると屋根が高くなります。山なら `L` で峰と谷をつなぎ、`C` で曲線も描けます。

```css
@layer design {
  [data-design='harbor'] .scene > i:nth-child(3) {
    inset: 53% 0 25%;
    background: var(--far);
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 44' preserveAspectRatio='none'%3E%3Cpath d='M0 35H10V30H15V33H21V19H26V28H30V24H37V32H43V22H47V13H50V22H54V33H65V28H70V34H80V29H85V20H89V27H94V24H100V33H107V30H114V34H120V44H0Z'/%3E%3C/svg%3E") 0 0 / 100% 100% no-repeat;
  }

  [data-design='harbor'] .scene > i:nth-child(4) {
    inset: 48% 0 25%;
    background: var(--near);
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 44' preserveAspectRatio='none'%3E%3Cpath d='M0 43H79V41H84V38H96V4L100 1 118 9V11L99 5V38H103V17L106 13 120 20V22L106 16V38H120V44H0Z M111 8H111.5V30H114V32H109V30H111Z'/%3E%3C/svg%3E") 0 0 / 100% 100% no-repeat;
  }
}
```

`%3C` と `%3E` は URL に入れた `<` と `>` です。`preserveAspectRatio='none'` で輪郭を面いっぱいに伸ばしています。幅によって形が伸びすぎるときは、輪郭の一部が画面外に続くように配置します。

### 雲や霧を継ぎ目なく流す

左右の端が同じ高さと傾きになる形を描き、横に繰り返します。動く帯は左に模様一枚分はみ出させ、ちょうど一枚分だけ右へ動かすと、始めと終わりが同じ絵になります。奥は淡くゆっくり、手前は少し濃く速くします。

```css
@layer design {
  [data-design='harbor'] .scene {
    --tile: 28rem;
    --cloud-shape: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 24' preserveAspectRatio='none'%3E%3Cpath d='M0 14C14 14 22 3 39 7S59 18 77 12 98 4 106 10Q114 14 120 14V18C106 18 100 12 85 17S56 23 38 16 16 18 0 18Z'/%3E%3C/svg%3E");
  }

  [data-design='harbor'] .scene > i:nth-child(1) { inset: 33% 0 auto; }
  [data-design='harbor'] .scene > i:nth-child(8) { inset: 66% 0 auto; }

  [data-design='harbor'] .scene > i:is(:nth-child(1), :nth-child(8))::before {
    content: '';
    position: absolute;
    inset: 0 0 auto calc(-1 * var(--tile));
    block-size: 3rem;
    background: var(--cloud);
    mask: var(--cloud-shape) 0 0 / var(--tile) 100% repeat-x,
      linear-gradient(transparent, black 40% 70%, transparent);
    mask-composite: intersect;
    opacity: .36;
  }

  [data-design='harbor'] .scene > i:nth-child(8)::before { block-size: 2rem; opacity: .48; }

  @media (prefers-reduced-motion: no-preference) {
    [data-design='harbor'] .scene > i:nth-child(1)::before { animation: harbor-flow 58s linear infinite; }
    [data-design='harbor'] .scene > i:nth-child(8)::before { animation: harbor-flow 31s linear infinite; }

    @keyframes harbor-flow {
      to { transform: translateX(var(--tile)); }
    }
  }
}
```

### 水面に光を返す

空の光と同じ横位置に、波で途切れる反射を置きます。横長の筋を重ね、楕円のマスクで端を溶かします。足元の桟橋が水より濃いので、視線は岸から沖へ移ります。

```css
@layer design {
  [data-design='harbor'] .scene > i:nth-child(5) {
    inset: 75% 0 0;
    background: linear-gradient(var(--far), var(--sea) 22%, var(--near));
  }

  [data-design='harbor'] .scene > i:nth-child(6) {
    inset: 75% 0 0;
    mask-image: radial-gradient(ellipse 16% 78% at var(--light-x) 15%, black, transparent);
  }

  [data-design='harbor'] .scene > i:nth-child(6)::before {
    content: '';
    position: absolute;
    inset: -6px 0 0;
    background: repeating-linear-gradient(177deg,
      transparent 0 5px, var(--glow) 6px 7px, transparent 8px 14px,
      color-mix(in srgb, var(--glow) 50%, transparent) 15px 16px, transparent 17px 23px);
    opacity: .7;
  }

  [data-design='harbor'] .scene > i:nth-child(7) {
    inset: 83% 0 0;
    background: var(--pier);
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 24' preserveAspectRatio='none'%3E%3Cpath d='M0 9L31 20 26 24H0Z M6 1H7.5V14H6Z M14 7H15V17H14Z M24 14H25V20H24Z'/%3E%3C/svg%3E") 0 0 / 100% 100% no-repeat;
  }

  @media (prefers-reduced-motion: no-preference) {
    [data-design='harbor'] .scene > i:nth-child(6)::before {
      animation: harbor-ripple 4s ease-in-out infinite alternate;
    }

    @keyframes harbor-ripple {
      to { opacity: .4; transform: translateY(6px); }
    }
  }
}
```

### 開幕と空の粒子を加え、夜の景色を描く

地平が見えてから光が昇ると、景色に時間が生まれます。動きを減らす設定では、これまでの静止した絵がそのまま見えます。空に色の縞が出るときは、薄い粒子を重ねて境目を目立たなくします。大きなノイズ模様を描いた試作では初回表示が約1秒止まりました。小さなタイルを繰り返し、装飾だけを開幕のあとに描きます。

明暗は別の時刻として描きます。朝は水平線が暖かく広がり、夜は小さな月と冷たい反射が残ります。色に加え、光の大きさや高さを変えると、時刻の差が伝わります。

```css
@layer design {
  [data-design='harbor'] .scene::after {
    content: '';
    position: absolute;
    inset: 0;
    opacity: .055;
    background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Cfilter id='grain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.83' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23grain)'/%3E%3C/svg%3E") repeat;
  }

  @media (prefers-color-scheme: dark) {
    [data-design='harbor'] .hero {
      --sky: #17263e;
      --horizon: #465574;
      --far: #555775;
      --near: #252e49;
      --sea: #3f516c;
      --pier: #151d30;
      --glow: #dfedff;
      --cloud: #8d9bb7;
      --ink: #f3ebdf;
    }

    [data-design='harbor'] .scene > i:nth-child(2) {
      background: radial-gradient(circle at var(--light-x) 46%,
        var(--glow) 0 1.45rem, transparent 1.5rem),
        radial-gradient(ellipse at var(--light-x) 46%,
          color-mix(in srgb, var(--glow) 25%, transparent), transparent 28%);
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    [data-design='harbor'] .scene > i:is(:nth-child(3), :nth-child(4)) {
      animation: harbor-appear 1.3s ease-out backwards;
    }

    [data-design='harbor'] .scene > i:nth-child(2) {
      animation: harbor-rise 2.1s ease-out .25s backwards;
    }

    [data-design='harbor'] .scene::after {
      animation: harbor-appear .55s linear .5s backwards;
    }

    @keyframes harbor-appear { from { visibility: hidden; opacity: 0; } }
    @keyframes harbor-rise { from { opacity: 0; transform: translateY(2.5rem); } }
  }
}
```

位置を決めるときも動かすときも、この例では `inset` と `transform` を使います。同じ要素に `translate` と `transform` を併用した試作では、ビルド時に CSS を圧縮する処理で両者がまとめられ、配置が崩れました。開幕と流れを重ねたいときは、開幕を層に、流れをその中の疑似要素に掛けると、それぞれを調整できます。

### 無操作で撮って並べ、一枚の絵として見る

1. 実ブラウザでトップを開き、手を触れず数秒おきに同じ位置を撮ります。画像を並べて自分で見ます。一枚ずつ額に入れられる絵でしょうか。主役や距離が伝わらなければ、輪郭の重なり、光と文字の場所から組み直して撮り直します。
2. 明るい画面と暗い画面、広い画面とスマートフォンで、文字とリンクがすぐ読めるか確かめます。動く背景の上では、文字に最も近い色になる場面を含めて、合成後の色でコントラストを測ります。
3. 動きを減らす設定でも、文字と操作を含む完成した画面が見えるか確かめます。記事も写真もない扉は `starter/` で `npm run dev -- --sample <slug> --fixture minimal-site` を実行すると開けます。 [画面の確認項目](DESIGN-SYSTEM.md#自動監査とブラウザでの視覚批評)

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
