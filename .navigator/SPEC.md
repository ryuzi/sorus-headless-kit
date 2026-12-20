# SPEC & タスクDAG: sorus-headless-kit v1

- 作成日: 2026-12-20
- 対象リポジトリ: `/mnt/d/Projects/sorus-headless-kit`（新規作成、MIT License、将来 `ryuzi/sorus-headless-kit` として公開予定）
- 統合ブランチ: `navigate/sorus-headless-kit-v1`（初期コミットを `main` に作成し、そこから統合ブランチを切る）
- 契約の正本: `/mnt/d/Projects/sorus/docs/contracts/headless-cms.md`（`schema: 1`）
- 規模: L（新規リポジトリ初期構築・Astro スターター＋型定義・クライアント＋下書きプレビュー＋AI 向けガイド骨格）

---

## 1. 確定仕様（ユーザー合意済み）

1. **リポジトリの位置づけ**:
   - SORUS 本体（`ryuzi/sorus`）の「外部依存ゼロ」原則を守り、`ryuzi/sorus-theme-kit` と対になる別リポジトリ `sorus-headless-kit` として構築する。
   - 契約の正本は SORUS 本体の `docs/contracts/headless-cms.md` であり、本リポジトリと食い違う場合は正本を優先する旨を明記する。
2. **ディレクトリ・ファイル構成（インターフェース固定）**:
   ```text
   sorus-headless-kit/
   ├── README.md                  # 入口（目的・3分クイックスタート・構成・Deploy Hook/外部表示/下書きプレビュー・正本リンク）
   ├── LICENSE                    # MIT License
   ├── AGENTS.md                  # AI コーディングエージェント向け作業ルール
   ├── ONE-SHOT.md                # 生成 AI に貼る自己完結プロンプトの骨格
   ├── .gitignore
   ├── .env.example               # SORUS_DATA_URL 等の設定例
   ├── .navigator/
   │   ├── verify.sh              # 統合検証スクリプト（保護対象）
   │   └── protected
   ├── fixtures/
   │   └── sample-site/           # schema: 1 完全準拠の静的モックデータ（オフライン起動・CI 用）
   │       ├── api-data/
   │       │   ├── site.json
   │       │   ├── articles.json
   │       │   ├── articles/<slug>.json
   │       │   ├── pages.json
   │       │   └── pages/<slug>.json
   │       ├── uploads/
   │       └── attachments/
   └── starter/                   # Astro 最小リファレンス実装（output: 'static'）
       ├── package.json
       ├── tsconfig.json
       ├── astro.config.mjs
       ├── .env.example
       ├── scripts/
       │   └── verify-preview.mjs # 下書きプレビュー＆SSRF拒否の自動E2E検証
       └── src/
           ├── lib/
           │   ├── sorus-types.ts
           │   ├── sorus-url.ts
           │   ├── sorus-tree.ts
           │   ├── sorus-client.ts
           │   └── __tests__/
           │       ├── sorus-url.test.ts
           │       ├── sorus-tree.test.ts
           │       └── sorus-client.test.ts
           ├── styles/global.css
           ├── layouts/BaseLayout.astro
           ├── components/
           │   ├── Header.astro
           │   ├── Footer.astro
           │   ├── ArticleCard.astro
           │   ├── ContentBody.astro
           │   └── FrontSections.astro
           └── pages/
               ├── index.astro
               ├── articles/index.astro
               ├── articles/[slug].astro
               ├── categories/[slug].astro
               ├── [...slug].astro
               ├── en/index.astro
               ├── en/articles/index.astro
               ├── en/articles/[slug].astro
               ├── en/categories/[slug].astro
               ├── en/[...slug].astro
               └── preview.astro
   ```
3. **契約準拠要件（`schema: 1`）**:
   - **5つのエンドポイント対応**: `/api-data/site.json`, `/api-data/articles.json`, `/api-data/articles/<slug>.json`, `/api-data/pages.json`, `/api-data/pages/<slug>.json`（スラッグは URL エンコード）。
   - **型定義（`starter/src/lib/sorus-types.ts`）**: `SiteData`, `MenuItem`, `FrontSection`, `Link`, `FeaturedImage`, `List<T>`, `ContentItem`, `ArticleItem`, `PageItem`, `Body`, `Article`, `Page` を `docs/contracts/headless-cms.md` と完全一致させる。`schema !== 1` は明示エラーにする。
   - **相対パス解決（`starter/src/lib/sorus-url.ts`）**:
     - `resolveAssetUrl(pathOrUrl, dataOrigin)`: `/uploads/...`, `/attachments/...`, `/og-image/...` 等のサイト内パスをデータ配信元（`SORUS_DATA_URL`）に解決する。絶対 URL（`http://`, `https://`）はそのまま維持。
     - `resolveSrcset(srcset, dataOrigin)`: カンマ区切りの各候補 URL を解決。
     - `resolveHtmlAssets(html, dataOrigin)`: 本文 HTML 内の `src`, `srcset`, `href` にある `/uploads/`, `/attachments/`, `/og-image/` を解決（外部 URL・`#anchor`・ページ内リンクは壊さない）。
     - `validatePreviewUrl(rawUrl)`: デスクトップ版下書きプレビュー用 URL 検証。`http:` または `https:` かつホストがループバック（`127.0.0.1`, `localhost`, `[::1]`）かつパスが `/_preview/<token>.json`（パストラバーサル・ユーザー情報・クエリ注入なし）のみ許可。それ以外は拒否（SSRF 防御）。
   - **データ取得（`starter/src/lib/sorus-client.ts`）**:
     - `SORUS_DATA_URL` が設定されていれば HTTP(S) で `/api-data/*` を取得。未設定（または `SORUS_USE_FIXTURES=1`）なら `../fixtures/sample-site` を読み込み、ローカルに SORUS が無くても即座に `npm run dev` / `npm run build` できる。
     - `fetchPreviewJson(rawUrl)`: `validatePreviewUrl` を通した上で、サーバー側 `fetch(url, { redirect: 'error' })` で取得し、`schema === 1` と Article/Page 構造を検証する。
   - **固定ページ階層・多言語（`starter/src/lib/sorus-tree.ts`）**:
     - `pages.json` のフラット配列から `lang` で絞り、`parent_slug` と `sort_order` で親子ツリーおよび階層パス（例: `guide/getting-started`）を構築。循環参照や孤立ノードがあっても落ちない安全実装。
     - `site.json` の `languages` に基づき、日本語（`/`）と英語（`/en/`）のルートを生成。`en` が無ければ英語ページは空で安全にビルド通過。
   - **`needs` による条件付き描画（`ContentBody.astro`）**:
     - SORUS 本文の `<span class="math-inline">\(...\)</span>` / `<span class="math-display">\[...\]</span>` に対し `needs.math === true` のときだけ KaTeX を読み込む。
     - SORUS 本文の `<pre class="mermaid">...</pre>` に対し `needs.mermaid === true` のときだけ Mermaid を読み込む。
     - `headings` による目次（TOC）、`attachments` のダウンロードリンク、`translations` の言語切替、`author`・`scholarly`（DOI・掲載誌・学会・共著者）を表示。
   - **下書きプレビュー（`preview.astro`）**:
     - `output: 'static'` を維持し、本番ビルド（`astro build`）はアダプター不要の純粋な静的サイトとして出力する（`/preview` は静的案内＋`<meta name="robots" content="noindex">`）。
     - ローカル開発時（`astro dev`）に `/preview?sorus_preview=http://127.0.0.1:<port>/_preview/<token>.json` を開くと、サーバー側で安全に検証・`GET` して未保存の下書きを描画する（CORS 不要）。
     - プレビュー時の本文・アイキャッチ画像パスは、`sorus_preview` のオリジン（例: `http://127.0.0.1:<port>`）に対して解決する。
4. **AI 向けキット文書（`README.md`, `AGENTS.md`, `ONE-SHOT.md`）**:
   - `sorus-theme-kit` に倣った分かりやすい日本語記述。
   - `ONE-SHOT.md` は骨格版として「利用者のヒアリング（サイト種別・雰囲気・フレームワーク）→ 契約要点（5エンドポイント・相対パス解決・CORS なし下書きプレビュー・`needs`・多言語）→ 実装ルール → 検証手順」を自己完結で収録。
5. **npm スクリプト契約（`starter/package.json`）**:
   - `npm run dev`: Astro 開発サーバー起動（既定ポート 4321）
   - `npm run build`: Astro 静的ビルド（`dist/` 出力）
   - `npm run preview`: ビルド済み静的サイトの確認
   - `npm run check`: `astro check`（TypeScript / Astro 型検査）
   - `npm test`: `src/lib/__tests__/*.test.ts` の単体テスト実行
   - `npm run verify:preview`: `scripts/verify-preview.mjs` による下書きプレビュー＆SSRF 拒否の自動 E2E 検証

---

## 2. スコープ外

- SORUS 本体（`ryuzi/sorus`）の `docs/` や公式サイト（`document.sorus`）へのリンク追記・ドキュメント更新（公開後に別タスクで実施）。
- GitHub リポジトリの作成および `git push`（ローカル完結。完了報告で手順を案内）。
- Next.js / Nuxt など Astro 以外のフレームワーク作例。
- npm パッケージ（独立 SDK）の公開。
- 重厚な CSS フレームワークや複雑なクライアントサイド状態管理の導入。

---

## 3. タスク DAG（所有ファイル非重複）

- 実行環境: Orca orchestration（`/mnt/d/Projects/sorus-headless-kit` を `git init`・初期コミット後、`orca-ide repo add` で登録して子の作業ツリー `new-child` で各タスクを実行）。
- 統合ブランチ: `navigate/sorus-headless-kit-v1`（各ワーカーは自分の子ブランチにコミットし、push しない。ナビゲーターが統合ブランチへ `--no-ff` マージしてコミット）。
- 比較実行: なし（ユーザー指定なし）。
- 同時実装ワーカー上限: 最大2（上限3以内）。

### Wave 1（並列 2 タスク）

| タスク | 役割 / モデル | 依存 | 所有ファイル | 完了条件 |
| :--- | :--- | :--- | :--- | :--- |
| `task-1`: `core-client-and-fixtures` | `implement` (`codex / gpt-6.2-sol / high`, openai) | なし | `fixtures/sample-site/**`, `.env.example`, `starter/package.json`, `starter/package-lock.json`, `starter/tsconfig.json`, `starter/astro.config.mjs`, `starter/.env.example`, `starter/src/lib/**` | `npm ci`/`npm install` 後、`npm test` 全 PASS・`npm run check` PASS。フィクスチャが `schema: 1` 全項目（多言語・親子ページ・math/mermaid・scholarly・attachments・front sections）を網羅 |
| `task-2`: `docs-and-ai-kit` | `implement` (`codex / gpt-6.2-sol / high`, openai) | なし | `README.md`, `AGENTS.md`, `ONE-SHOT.md` | 契約正本への参照、`starter/`・`fixtures/`・コマンド名の整合、`ONE-SHOT.md` に相対パス解決・非 CORS プレビュー・SSRF 対策・`needs`・多言語の必須約束が含まれること |

### Wave 2（Wave 1 統合後、1 タスク）

| タスク | 役割 / モデル | 依存 | 所有ファイル | 完了条件 |
| :--- | :--- | :--- | :--- | :--- |
| `task-3`: `astro-pages-and-preview` | `implement` (`codex / gpt-6.2-sol / high`, openai) | `task-1` | `starter/src/styles/**`, `starter/src/layouts/**`, `starter/src/components/**`, `starter/src/pages/**`, `starter/scripts/verify-preview.mjs` | `npm run check` PASS、`npm test` PASS、`npm run build` PASS、`npm run verify:preview` PASS、`.navigator/verify.sh` が exit 0 |

### 統合後検証・独立レビュー

- **統合検証**: `.navigator/verify.sh` を統合ブランチ `navigate/sorus-headless-kit-v1` で実行（exit 0）。
- **UI 検証**: ナビゲーター自身が `astro dev` を起動し、Orca の内蔵ブラウザでトップ・記事詳細（数式・Mermaid・添付・翻訳）・固定ページ階層・下書きプレビュー画面を確認し、`.navigator/evidence/` にスクリーンショット保存。
- **独立レビュー**: 全実装が `openai` ファミリーのため、`models.py pick review --avoid openai` で選定した **`claude / opus / high`（`anthropic` ファミリー）** による `git diff <開始SHA>` 全体の独立レビューを実施（指摘対応は最大2巡）。

---

## 4. エンドツーエンドの検証手順

1. `cd /mnt/d/Projects/sorus-headless-kit && .navigator/verify.sh` が exit 0 であること：
   - `starter/` で `npm run check`（`astro check`）が成功すること。
   - `starter/` で `npm test`（URL/HTML 相対パス解決、プレビュー URL 検証・SSRF 拒否、親子ツリー・多言語、クライアント取得・schema 検証の単体テスト）が全件 PASS すること。
   - `starter/` でフィクスチャを使った `npm run build` が成功し、`dist/index.html`, `dist/articles/index.html`, `dist/en/index.html`, `dist/preview/index.html` 等が生成されること。
   - `starter/` で `npm run verify:preview` がモックプレビュー JSON サーバー（ループバック）と `astro dev` を起動し、正常な `?sorus_preview=http://127.0.0.1:<port>/_preview/<token>.json` で下書きタイトル・本文・解決済み画像 URL が描画され、外部 URL・不正パスが拒否されることを自動検証すること。
   - `README.md`, `AGENTS.md`, `ONE-SHOT.md` が存在し空でないこと。
2. Orca 内蔵ブラウザでローカル開発サーバー上のトップ・記事詳細（KaTeX/Mermaid）・固定ページ・下書きプレビューを確認し、スクリーンショットを `.navigator/evidence/` に保存すること。
3. 独立レビュー（`claude / opus / high`）で高・中の指摘が解消され、再検証が通ること。
