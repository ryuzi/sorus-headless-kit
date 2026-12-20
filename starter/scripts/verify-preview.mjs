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
const invalidPath = '/api-data/site.json';
const forbiddenUrl = 'https://example.com/_preview/a.json';
const hits = [];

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
  // Any unintended public-data lookups will also hit the mock and fail the request assertions.
  process.env.SORUS_DATA_URL = desktopOrigin;
  process.env.SORUS_USE_FIXTURES = '0';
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
    if (source !== undefined) assert.ok(!html.includes(source), 'The preview URL must stay out of the HTML');
    return html;
  }

  await requestPreview(undefined, 200, 'preview instructions');
  for (const [path, document, kind] of [[articlePath, article, 'article'], [pagePath, page, 'page']]) {
    const html = await requestPreview(desktopOrigin + path, 200, `${kind} draft`);
    assert.ok(html.includes(`>${document.title}</h1>`));
    assert.ok(html.includes(`Unsaved ${kind} body`));
    assert.ok(html.includes(`src="${desktopOrigin}/uploads/${kind}-body.webp"`));
    assert.ok(html.includes(`src="${desktopOrigin}/uploads/cover.webp"`));
    assert.ok(html.includes(`href="${desktopOrigin}/attachments/draft.txt"`));
    assert.ok(html.includes('draft-badge'));
  }
  await requestPreview(forbiddenUrl, 400, 'off-host preview URL');
  await requestPreview(desktopOrigin + invalidPath, 400, 'non-preview path');
  await requestPreview(desktopOrigin + redirectPath, 502, 'redirecting preview URL');
  await requestPreview(desktopOrigin + invalidDocumentPath, 502, 'unsupported draft schema');
  assert.equal(forbiddenAttempts, 0);
  assert.deepEqual(hits, [
    ['GET', articlePath],
    ['GET', pagePath],
    ['GET', redirectPath],
    ['GET', invalidDocumentPath],
  ]);
  console.log('Draft article and page rendered. Disallowed URLs, redirects, and invalid JSON were rejected.');
} finally {
  globalThis.fetch = realFetch;
  await Promise.all([
    astro?.stop(),
    desktop.listening ? new Promise((resolve, reject) =>
      desktop.close((error) => error ? reject(error) : resolve())) : undefined,
  ]);
}
