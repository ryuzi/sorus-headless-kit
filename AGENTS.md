# AGENTS.md — SORUS ヘッドレス制作キットの作業ルール

このキットは、SORUS の公開 JSON で独自のフロントエンドを作るための作例と指示文を提供する。契約の正本は SORUS 本体の `docs/contracts/headless-cms.md`。このキットの実装や文書と食い違う場合は正本を優先する。製品名は本文で「SORUS」と書き、コマンド、パス、URL、JSON の値などの識別子は `sorus` のままにする。 [ヘッドレス CMS の公開契約](https://github.com/ryuzi/sorus/blob/main/docs/contracts/headless-cms.md)

## 構成

- `README.md` は利用者の入口と7作例のプレビューギャラリー。`ONE-SHOT.md` はそのまま生成 AI に貼れる指示文。`CSS-CRAFT.md` は純 CSS で `.scene` に動く風景を描く手引き。`kasumi` は霧が流れる山あいの湖を朝と夜で描く。開幕やスクロール、画面切り替えの技法も扱う。`DESIGN-SYSTEM.md` は構図、CSS の設計方針、配色と画面の確認手順。
- `fixtures/sample-site/` は `schema: 1` の公開 JSON と画像・添付資料。SORUS なしでの起動・ビルド・検証に使う。開発サーバーは `SORUS_DATA_URL` が未設定か `SORUS_USE_FIXTURES=1` のときに使用する。静的ビルドは `SORUS_DATA_URL` か `SORUS_USE_FIXTURES=1` の指定が必要。`SORUS_FIXTURE_SET=minimal-site` を指定すると、記事0件・表示用の写真なしの `fixtures/minimal-site/` に切り替わる。
- `starter/src/lib/sorus-types.ts` は公開スキーマの型定義。`starter/src/lib/sorus-url.ts` はアセットとプレビューの URL を扱い、`starter/src/lib/sorus-tree.ts` は固定ページの階層を作り、`starter/src/lib/sorus-client.ts` はデータ取得を受け持つ。
- `starter/src/lib/sorus-design.ts` は `SORUS_SAMPLE` による作例選択と書体設定を扱う。未設定か空なら `kasumi` が既定となる。`starter/src/styles/` の共通レイヤー順は `@layer reset, tokens, base, layout, components, design, motion;`。
- `samples/<slug>/` は `kenchiku`・`shosai`・`shinbun`・`kuro`・`garou`・`tech-docs`・`kasumi` の7作例を持つ。各作例に `sample.json`、`style.css`、`README.md` を置き、ギャラリーへの掲載時は実ブラウザで撮影した `preview-front.webp` と `preview-list.webp` を添える。作例の各セレクタはカンマで区切った枝ごとに `[data-design='<slug>']` で始め、ネストでは親のスコープを引き継ぎます。単独の `:root` は使いません。利用者のサイトを作るときは作例を上書きせず、複製して書き換える。 [作例を複製する手順](ONE-SHOT.md#4-生成する)
- `starter/src/pages/preview.astro` はデスクトップ版の下書きプレビュー。公開サイトは Astro の `output: 'static'` を維持する。
- `.env.example` と `starter/.env.example` は環境変数の例。`.navigator/verify.sh` は統合検証の入口。`tools/visual-audit.mjs` は作例カタログ・配色・CSS レイヤー・モーションガードを検査し、7作例 × 2フィクスチャの全14組をビルドする。

## 契約を守る

- `/api-data/site.json`、`/api-data/articles.json`、`/api-data/articles/<slug>.json`、`/api-data/pages.json`、`/api-data/pages/<slug>.json` の5つを扱う。詳細のスラッグは1セグメントとしてエンコードする。最上位の `schema !== 1` は明示エラーにする。空の一覧や省略可能なフィールドも契約どおりに扱う。
- 配信元を基準に `/uploads/`、`/attachments/`、`/og-image/` などのアセットを解決する。アイキャッチの `src`・`srcset`、添付の `path`、本文 HTML の `src`・`srcset`・`href` が対象。`srcset` は候補ごとに URL を解決して記述子を保つ。絶対 URL、ページ内アンカー、通常のページリンクはそのまま扱う。自サイトの記事・固定ページへのリンクは表示側のルートで組み立てる。
- `site.json` の `languages` と項目の `lang` で言語を切り替え、翻訳リンクは `translations` に従う。固定ページは `/<slug>`、英語は `/en/<slug>` とし、トップに割り当てたページは各言語のトップ URL を使う。言語ごとに `parent_slug` と `sort_order` で作ったツリーは、パンくずリスト、サイドバー、子ページ一覧に使う。親が見つからない場合や循環参照があっても処理を止めない。
- 本文の `needs.math` が真のときだけ KaTeX を、`needs.mermaid` が真のときだけ Mermaid を読み込む。目次は `headings`、添付リンクは `attachments` を使う。

## 下書きプレビューの取得先を制限する

- `sorus_preview` は外部入力として毎回検証する。HTTP(S) でホストが `127.0.0.1`、`localhost`、`[::1]` のいずれか、パスが `/_preview/<token>.json` の場合だけ許可する。トークンは1セグメントとし、パストラバーサル、ユーザー情報、クエリ、フラグメントを含む URL は拒否する。
- 検証を通った URL だけをローカル開発サーバーから `GET` し、`fetch` では `redirect: 'error'` を指定する。下書き JSON には CORS ヘッダーが付かない。受信した `schema: 1` と Article または Page の構造を確認してから描画する。
- 下書きの本文やアイキャッチなどのアセットは検証済みプレビュー URL のオリジンで解決する。トークンや下書きをログ・キャッシュ・静的成果物に残さない。本番の `/preview` には `noindex` 付きの案内を出す。

## 開発フロー

1. 着手前に、正本の契約と担当範囲（どのファイルを変えるか）を確認する。
2. `.navigator/protected` に列挙されたパスは編集しない。対象には `.navigator/verify.sh`、`.navigator/protected`、`LICENSE` が含まれる。
3. 変更後に差分が担当範囲に収まることを確かめ、下の完了条件のとおり検証する。

## コマンド

| コマンド | 実行場所 | 確認する内容 |
| :--- | :--- | :--- |
| `npm run dev` | `starter/` | 開発サーバー（既定ポート `4321`）と画面の確認 |
| `npm run dev:<sample>` | `starter/` | `kenchiku`・`shosai`・`shinbun`・`kuro`・`garou`・`tech-docs`・`kasumi` のいずれかで開発サーバーを起動 |
| `npm run dev:minimal` | `starter/` | `minimal-site`（記事0件・写真なし）で開発サーバーを起動 |
| `npm run build` | `starter/` | 静的サイトを `dist/` に生成 |
| `npm run preview` | `starter/` | 生成済みの静的サイトを確認 |
| `npm run check` | `starter/` | Astro と TypeScript の型検査 |
| `npm test` | `starter/` | データ取得・URL 解決・ツリー構築の単体テスト |
| `npm run verify:preview` | `starter/` | ローカルの下書き描画と SSRF 防止の自動検証 |
| `npm run audit:design` | `starter/` | 作例カタログ、WCAG AA の文字コントラスト、CSS レイヤー、モーションガード、全14組の静的ビルド |
| `node tools/visual-audit.mjs` | リポジトリのルート | 同じデザイン監査をルートから実行 |
| `.navigator/verify.sh` | リポジトリのルート（Bash） | 必須ファイルとフィクスチャの確認から型検査・テスト・ビルド・プレビュー検証まで |

## 完了条件

- 契約、実装、フィクスチャ、利用者向け手順が一致し、文書のリンクが有効である。配色の値は `style.css` を正本とし、文書には書き写さない。ギャラリーと各作例の README にトップと記事一覧の WebP が表示される。
- `.navigator/verify.sh` が成功し、フィクスチャでトップ・記事一覧・英語トップ・プレビュー案内の静的ファイルが出力される。ローカル開発サーバーで下書きのタイトル・本文・画像の表示と許可外 URL の拒否を確認できる。
- スタイルや作例を変更した場合は、ルートから `node tools/visual-audit.mjs` を実行する。Light / Dark とも指定の7配色ペア（`--accent` と `--surface` を含む）が 4.5:1 以上で、スタイルルール・キーフレーム・宣言が `@layer` に属し（最上位の `@property` 登録の記述子を除く）、`@view-transition` と `animation-timeline` のガードがあり、全14組のビルドで `<html>` の `data-design` が `SORUS_SAMPLE` の選択と一致することを確かめる。
- 表示に変更がある場合は、`sample-site` と `minimal-site` の両方を実ブラウザで開く。トップ、記事一覧、記事詳細（目次・数式・Mermaid・添付・翻訳）、固定ページ階層、下書きプレビューのうち影響する画面を該当するフィクスチャで確認する。Light / Dark とデスクトップ・モバイルで、必須の2項目（一覧の読み順が明確で末尾の孤立や空の画像枠がない。意図した余白は許容する、記事0件でも扉が成立する）を確かめる。 [視覚批評チェックリスト](DESIGN-SYSTEM.md#自動監査とブラウザでの視覚批評)
