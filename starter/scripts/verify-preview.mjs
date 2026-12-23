import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { dev } from 'astro';

const articlePath = '/_preview/article_fixture.json';
const pagePath = '/_preview/page_fixture.json';
const redirectPath = '/_preview/redirect_token.json';
const redirectTarget = '/_preview/redirect_target.json';
const invalidDocumentPath = '/_preview/invalid_fixture.json';
const sitePath = '/api-data/site.json';
const draftNotice = /下書きを表示|SORUS の下書き/;
const devNotice = /<details class="dev-source"|制作中/;
const forbiddenUrl = 'https://example.com/_preview/a.json';
const hits = [];
const site = {
  schema: 1,
  site: { name: 'Preview Test Site', description: '', copyright: 'Preview Test Copyright', image: {} },
  languages: [
    { lang: 'ja', name: 'Preview Test Site', path: '/', image: {} },
    { lang: 'en', name: 'Preview Test Site', path: '/en/', image: {} },
  ],
  menu: [{ label: 'Preview Test Menu', path: '/guide' }],
  footer_menu: [{ label: 'Preview Test Footer', path: '/about' }],
  front: { pages: [], sections: [] },
  categories: [],
};
let siteStatus = 200;
let siteDocument = site;

const draft = {
  schema: 1,
  lang: 'ja',
  excerpt: '',
  published_at: '',
  updated_at: '',
  image: { src: '/uploads/cover.webp', alt: 'Draft cover' },
  headings: [],
  needs: { math: false, mermaid: false },
  attachments: [{ filename: 'draft.txt', mime_type: 'text/plain', size: 20, path: '/attachments/draft.txt' }],
  translations: [],
  seo: { description: '', image: {} },
};
const article = {
  ...draft,
  slug: 'article-draft',
  title: 'Unsaved article title',
  html: '<p>Unsaved article body</p><img src="/uploads/article-body.webp" alt="">',
};
const page = {
  ...draft,
  slug: 'page-draft',
  lang: 'en',
  sort_order: 0,
  title: 'Unsaved page title',
  html: '<p>Unsaved page body</p><img src="/uploads/page-body.webp" alt="">',
};

const desktop = createServer((request, response) => {
  hits.push([request.method, request.url]);
  if (request.url === sitePath) {
    response.writeHead(siteStatus, { 'Content-Type': 'application/json' }).end(JSON.stringify(siteDocument));
    return;
  }
  if (request.url === redirectPath) {
    response.writeHead(302, { Location: redirectTarget }).end();
    return;
  }
  const documents = {
    [articlePath]: article,
    [pagePath]: page,
    [invalidDocumentPath]: { ...article, schema: 2 },
  };
  const document = documents[request.url];
  if (document) {
    // Desktop previews have no CORS header.
    response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(document));
  } else {
    response.writeHead(404).end();
  }
});

let astro;
const realFetch = globalThis.fetch;
let forbiddenAttempts = 0;
globalThis.fetch = (input, init) => {
  if ((input instanceof Request ? input.url : String(input)) === forbiddenUrl) {
    forbiddenAttempts++;
    throw new Error('Unexpected outbound preview request');
  }
  return realFetch(input, init);
};

try {
  const listening = once(desktop, 'listening');
  desktop.listen(0, '127.0.0.1');
  await listening;
  const desktopOrigin = `http://127.0.0.1:${desktop.address().port}`;
  process.env.SORUS_DATA_URL = desktopOrigin;
  process.env.SORUS_USE_FIXTURES = '0';
  process.env.SORUS_SAMPLE = 'shosai';
  process.env.ASTRO_TELEMETRY_DISABLED = '1';
  astro = await dev({
    root: fileURLToPath(new URL('../', import.meta.url)),
    server: { host: '127.0.0.1', port: 0, open: false },
  });
  const previewUrl = new URL('/preview', `http://127.0.0.1:${astro.address.port}`);

  async function requestPreview(source, status, label) {
    const url = new URL(previewUrl);
    if (source !== undefined) url.searchParams.set('sorus_preview', source);
    const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    const html = await response.text();
    assert.equal(response.status, status, label);
    assert.equal(response.headers.get('cache-control'), 'no-store', label);
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer', label);
    assert.match(html, /<meta name="robots" content="noindex"/, label);
    assert.match(html, /<meta name="referrer" content="no-referrer"/, label);
    // The notice says what is shown, so an error screen must not carry it.
    assert.equal(devNotice.test(html), status === 200, label + ': development notice');
    if (source?.startsWith('http')) assert.ok(!html.includes(source), 'The preview URL must stay out of the HTML');
    return html;
  }

  function assertSiteChrome(html) {
    const header = html.match(/<header class="site-header"[^>]*>[\s\S]*?<\/header>/)?.[0] ?? '';
    const footer = html.match(/<footer class="site-footer"[^>]*>[\s\S]*?<\/footer>/)?.[0] ?? '';
    assert.match(header, /<a class="site-brand"[^>]*>Preview Test Site<\/a>/);
    assert.match(header, /<a href="\/guide"[^>]*>\s*Preview Test Menu\s*<\/a>/);
    assert.match(footer, /<a href="\/about"[^>]*>\s*Preview Test Footer\s*<\/a>/);
    assert.match(footer, /<small class="footer-copyright"[^>]*>\s*Preview Test Copyright\s*<\/small>/);
  }

  assertSiteChrome(await requestPreview(undefined, 200, 'preview instructions'));
  for (const [path, document, kind] of [[articlePath, article, 'article'], [pagePath, page, 'page']]) {
    const html = await requestPreview(desktopOrigin + path, 200, `${kind} draft`);
    assertSiteChrome(html);
    assert.ok(html.includes(`>${document.title}</h1>`));
    assert.ok(html.includes(`Unsaved ${kind} body`));
    assert.ok(html.includes(`src="${desktopOrigin}/uploads/${kind}-body.webp"`));
    assert.ok(html.includes(`src="${desktopOrigin}/uploads/cover.webp"`));
    assert.ok(html.includes(`href="${desktopOrigin}/attachments/draft.txt"`));
    assert.ok(html.includes('draft-badge'));
    assert.match(html, draftNotice);
  }
  for (const [source, status, label] of [
    ['invalid', 400, 'malformed preview URL'],
    [forbiddenUrl, 400, 'off-host preview URL'],
    [desktopOrigin + sitePath, 400, 'non-preview path'],
    [desktopOrigin + redirectPath, 502, 'redirecting preview URL'],
    [desktopOrigin + invalidDocumentPath, 502, 'unsupported draft schema'],
  ]) {
    await requestPreview(source, status, label);
  }

  for (const [status, document, label] of [
    [500, {}, 'site.json HTTP failure'],
    [200, { schema: 1, site: site.site }, 'site.json missing required fields'],
  ]) {
    siteStatus = status;
    siteDocument = document;
    const html = await requestPreview(desktopOrigin + articlePath, 502, label);
    assert.match(html, /公開サイトの情報（site\.json）を取得できないため、プレビューを表示できません/);
    assert.match(html, /\.env の SORUS_DATA_URL を確認してから、再読み込みしてください/);
    const body = html.slice(html.indexOf('<body'));
    assert.match(body, /<a href=""[^>]*>\s*再読み込み\s*<\/a>/);
    assert.match(html, /<html lang="ja" data-design="shosai"/);
    assert.match(html, /<style[^>]*>[^<]*\.preview-message\s*\{/);
    assert.doesNotMatch(body, /class="site-brand"|class="site-footer"|Preview Test Site/);
  }

  assert.equal(forbiddenAttempts, 0);
  assert.deepEqual(hits, [
    ['GET', sitePath],
    ['GET', sitePath],
    ['GET', articlePath],
    ['GET', sitePath],
    ['GET', pagePath],
    ['GET', sitePath],
    ['GET', sitePath],
    ['GET', sitePath],
    ['GET', sitePath],
    ['GET', redirectPath],
    ['GET', sitePath],
    ['GET', invalidDocumentPath],
    ['GET', sitePath],
    ['GET', sitePath],
  ]);

  await astro.stop();
  astro = undefined;
  process.env.SORUS_USE_FIXTURES = '1';
  process.env.SORUS_FIXTURE_SET = 'sample-site';
  process.env.SORUS_SAMPLE = 'kasumi';
  astro = await dev({
    root: fileURLToPath(new URL('../', import.meta.url)),
    server: { host: '127.0.0.1', port: 0, open: false },
  });
  previewUrl.port = astro.address.port;
  const home = await fetch(new URL('/', previewUrl));
  assert.equal(home.status, 200);
  assert.match(await home.text(), />朝霧のほとりで<\/h1>/);
  const fixturePreview = await requestPreview(desktopOrigin + articlePath, 200, 'draft alongside demo fixtures');
  assert.match(fixturePreview, /<a class="site-brand"[^>]*>SORUS Headless サンプル<\/a>/);
  assert.match(fixturePreview, />Unsaved article title<\/h1>/);
  assert.doesNotMatch(fixturePreview, /朝霧のほとりで|>霞<\/a>/);
  console.log('Branded drafts and styled site-data errors rendered. Disallowed URLs, redirects, and invalid JSON were rejected.');
} finally {
  globalThis.fetch = realFetch;
  await Promise.all([
    astro?.stop(),
    desktop.listening ? new Promise((resolve, reject) =>
      desktop.close((error) => error ? reject(error) : resolve())) : undefined,
  ]);
}
