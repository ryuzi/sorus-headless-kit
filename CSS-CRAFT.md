# CSS-CRAFT.md — 純 CSS で動きと光をつくる手引き

SORUS ヘッドレス制作キットの6作例で実際に動いている、モダン CSS の動き・光・奥行きの技法集です。この kit の作例は、GSAP、Framer Motion、Tailwind などのライブラリを使わずに作っています（作例の方針で、あなたのサイトを縛るものではありません）。スニペットは `starter/src/styles/motion.css` と `samples/<slug>/style.css` の抜粋または要約です。どれも `@layer design { … }` で包んであり、作例の `style.css` に追記して `node tools/visual-audit.mjs` の監査を通る形です（`@property` の登録は最上位に置きます）。別の作例で使うときは、セレクタの `data-design` の値を置き換えてください。共通の動き（`.reveal-in`、読書進捗、View Transitions）は `starter/src/styles/motion.css` に入っているので、貼り足さなくても動きます。生成 AI へ貼る指示文は [ONE-SHOT.md](ONE-SHOT.md)、配色と組版の方針は [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md)、作例の一覧は [README.md](README.md) にあります。

## なぜ「動きと光」が感動を決めるのか

感動は、静かな画面にだけ動きが差し込まれたときの落差から生まれます。次の3つを出発点にします。

1. **主役の仕掛けを絞る。** すべてを動かすと落ち着かず、安っぽく見えがちです。開幕の演出、一覧のスポットライト、スクロールの奥行きなど、作例の骨格に合うものを選びます（目安は1ページに2〜3個）。
2. **静止状態の組版と色が先に完成していること。** 動きを止めても、色、読みやすい行長と余白だけで成立する画面にします。動きは仕上げの一手です。
3. **動かなくても読めること。** 動きの初期状態で本文や操作を隠さず、`prefers-reduced-motion: reduce` や非対応ブラウザでは静止した完成形を見せます。

## 共通の約束

レイヤーは kit 内部の約束、対応検査と動きの軽減は守る条件、動かす属性と長さは目安です。

| 約束 | 内容 |
| :--- | :--- |
| イージング | `starter/src/styles/motion.css` の `:root` に `--ease-expo: cubic-bezier(.16, 1, .3, 1)` と `--ease-quint: cubic-bezier(.22, 1, .36, 1)` を定義。作例は主に `--ease-expo` を使う |
| レイヤー | kit では、動きを `@layer motion`（共通）か各作例の `@layer design` の中に書く。監査がレイヤー外の宣言をエラーにする |
| メディア条件 | 装飾の動きは `@media (prefers-reduced-motion: no-preference)` の内側だけで有効にする |
| 対応検査 | 新しい機能は `@supports` で囲み、非対応では何も起きない（ポリフィル不要）状態にする |
| 動かす属性 | 目安として、合成だけで済む `transform`、`opacity`、`clip-path` を中心にする。`width`・`top` などレイアウトを動かす属性は、かくつきやすい |
| 長さ | 開幕は 460〜960ms、ホバーは 180〜420ms、スタッガーの遅延は 80〜300ms が目安 |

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

タイムラインは `var(--<名前>-timeline, view(block))` のようにカスタムプロパティ経由で指定します。作例が共通の `.reveal-in` を止めたいときは、`--reveal-in-timeline: none` を設定します。

### 共通のカーテン開示

`starter/src/styles/motion.css` の `.reveal-in` は、画面に入る前半（`entry 0% entry 45%`）で、下から 1.5rem 持ち上がりながら下端のマスクを開きます。透明度は変えないので、途中で止まっても文字は薄くなりません。

```css
@layer design {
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

カードの1枚にホバーかフォーカスがあるとき、**ほかのカード**を沈めて、選んだ1件に光を当てます。JavaScript は不要で、キーボードの `:focus-within` でも同じ効果になります。6作例すべてが同じ構造を使います。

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

`@property` を登録すると、角度やパーセントのカスタムプロパティをアニメーションできます。kit では `@property` をスタイルシートの最上位に置きます（`tools/visual-audit.mjs` は、最上位の登録とその `syntax`・`inherits`・`initial-value` をレイヤー外でも許可します）。kit の作例は、動きの部分を `@supports at-rule(@property)` で囲んでいます。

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
@layer design {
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
2. **主役の仕掛けを選ぶ。** 下の対応表から、骨格に合うものを選びます。目安は2〜3個で、1つの要素には重ねすぎないようにします。
3. **合成されるプロパティを中心に書く。** `transform`、`opacity`、`clip-path`、`filter` が目安です。大きなぼかしや影の連続的なアニメーションは、小さな面に限ると軽く済みます。
4. **ガードを付ける。** 装飾の動きは `@media (prefers-reduced-motion: no-preference)` の内側に置き、新しい機能は `@supports` で囲みます。非対応の環境は、静止した完成形のままになります（kit の作例はさらに `@layer` の内側に置きます）。
5. **開始状態で取り残さない。** `both` または `backwards` の fill-mode を使い、`opacity: 0` で始めるなら、必ず終端で `1` に戻します。キーボードで入るボタンや入力欄は `:focus-within` で保護します。
6. **実ブラウザで両モードを確認する。** 動きを有効にした状態と `prefers-reduced-motion: reduce` の状態で、開幕の完了、ホバーとフォーカスのスポットライト、スクロールの入場、`opacity: 0` のまま残る要素がないことを見ます。

守ること（壊れる、または kit の監査がエラーにする書き方）:

- 止めたいときは、動きの宣言を `no-preference` の内側にだけ書き、`reduce` では何も動かない状態にします。
- `animation-timeline` を `animation` の前に書かない。
- kit の監査を使う場合、`animation-timeline` は `no-preference` と `@supports (animation-timeline: …)` の両方の内側に置き、`@property` の登録以外は `@layer` の中に書く。

目安（作例の個性に合わせて変えてかまいません）:

- 弾む、揺れる、回り続けるなどの動きは、酔いやすいので控えめにする。ホバーの移動は 4px 前後が落ち着きます。
- 動きの代わりに色を増やさず、アクセントの役割を決めておく。

### どの作例でどの技法を見られるか

| 技法 | `kenchiku` | `shosai` | `shinbun` | `kuro` | `garou` | `tech-docs` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 開幕（`clip-path`・罫線の伸長・ぼかし） | ✓ | ✓ | ✓ | ✓ | ✓ | 控えめなフェードアップ |
| 2 スクロールの奥行き（`view()`） | 写真の焦点 | 墨のにじみ | 写真のパン・引用 | 写真の奥行き | 偶奇列の歩行・額装 | コード・表・引用 |
| 2 スクロールの奥行き（`scroll()`） | 読書進捗（共通） | 読書進捗（共通） | 読書進捗（共通） | ヘッダー凝縮・読書進捗（グラデーション） | 読書進捗（共通） | 読書進捗（共通） |
| 3 `:has()` スポットライト | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 3 `@property` の光 | — | 墨の濃度 | — | 回転エッジ・環境光 | — | コードの光沢 |
| 3 レール・下線 | 精密スライド下線 | — | — | — | — | 左レール |
| 4 画像と見出しのモーフ | ✓（共通） | ✓（共通） | ✓（共通） | ✓（共通） | ✓（共通） | ✓（共通） |
| 5 スクロール連動目次 | — | — | — | — | — | ✓ |

新しい作例を作るときは、主役を絞って選びます（目安は2〜3個）。たとえば `kuro` は回転エッジ・ガラスヘッダー・写真の奥行き、`garou` は歩行パララックス・額装の入場・スポットライトの組み合わせです。

## 確認コマンド

```sh
node tools/visual-audit.mjs
```

ルートで実行すると、配色、`@layer`、モーションガード、全12組のビルドを検査します。1作例だけ確認するときは `--sample <slug>`、ビルドを省くときは `--css-only` を付けます。表示の確認は、1440px と 390px、Light と Dark、動きの有効と軽減の両方で行います。
