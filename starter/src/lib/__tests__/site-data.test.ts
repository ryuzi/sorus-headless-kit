import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const fixtures = new URL('../../../../fixtures/sample-site/', import.meta.url);

// Publish a variant of the sample site: empty categories, no excerpt in Japanese, no front page in English,
// and a different share image for each language.
const overrides: Record<string, (data: any) => void> = {
  '/api-data/site.json': (site) => {
    const add = (lang: string, slug: string, name: string) => site.categories.push({
      lang, slug, name, description: `${name} description`, path: `${lang === 'ja' ? '' : '/' + lang}/categories/${slug}`,
    });
    add('ja', 'soon', 'Coming soon');
    // Japanese articles use this slug, but no English article does.
    add('en', 'design', 'Design');
    site.menu.push({ lang: 'ja', label: 'Coming soon', path: '/categories/soon' });
    for (const language of site.languages) {
      language.description = `Description for ${language.lang}`;
      language.image = { path: language.lang === 'en' ? '/en/og-image/site.png' : '/og-image/site-ja.png' };
    }
    site.front.pages = site.front.pages.filter((page: any) => page.lang !== 'en');
  },
  '/api-data/pages/home.json': (page) => {
    page.excerpt = '';
    page.seo.description = 'Home SEO description';
    page.seo.image = {};
  },
};

test('builds category navigation, front descriptions and share images from the published site data', async (t) => {
  const server = createServer((request, response) => {
    const path = request.url!;
    readFile(new URL('.' + path, fixtures), 'utf8').then((body) => {
      const data = JSON.parse(body);
      overrides[path]?.(data);
      response.end(JSON.stringify(data));
    }, () => response.writeHead(404).end());
  });
  await once(server.listen(0, '127.0.0.1'), 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  await mkdir(join(root, 'node_modules/.cache'), { recursive: true });
  const outDir = await mkdtemp(join(root, 'node_modules/.cache/site-data-'));
  t.after(() => rm(outDir, { recursive: true, force: true }));
  // Asynchronous, so that this process can keep answering the build's requests.
  await promisify(execFile)(process.execPath, [join(root, 'node_modules/astro/bin/astro.mjs'), 'build', '--outDir', outDir], {
    cwd: root,
    env: {
      ...process.env,
      SORUS_DATA_URL: origin,
      SORUS_USE_FIXTURES: '',
      SORUS_SAMPLE: 'kasumi',
      ASTRO_TELEMETRY_DISABLED: '1',
    },
    timeout: 120_000,
  });
  const page = (path: string) => readFile(join(outDir, path, 'index.html'), 'utf8');
  const nav = (html: string) => [...(html.match(/<nav class="category-nav"[\s\S]*?<\/nav>/)?.[0] ?? '')
    .matchAll(/<a href="([^"]*)"( aria-current="page")?/g)].map(([, href, current]) => current ? `${href} *` : href);
  const japanese = ['/categories/field-notes', '/categories/design', '/categories/essays'];

  assert.deepEqual(nav(await page('articles')), ['/articles *', ...japanese]);
  assert.deepEqual(nav(await page('en/articles')), ['/en/articles *', '/en/categories/field-notes']);

  const empty = await page('categories/soon');
  assert.match(empty, /<h1[^>]*>Coming soon<\/h1>/);
  assert.match(empty, /<p class="lede"[^>]*>Coming soon description<\/p>/);
  assert.match(empty, /<p class="empty"[^>]*>公開記事はありません。/);
  // As in SORUS's article filter, the open category stays listed even when it is empty.
  assert.deepEqual(nav(empty), ['/articles', ...japanese, '/categories/soon *']);
  assert.deepEqual(nav(await page('categories/design')), ['/articles', japanese[0], `${japanese[1]} *`, japanese[2]]);

  const lede = (html: string) => html.match(/<div class="hero-copy"[\s\S]*?<p class="lede"[^>]*>([^<]*)<\/p>/)?.[1];
  const meta = (html: string) => html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  const japaneseHome = await page('');
  assert.equal(lede(japaneseHome), 'Description for ja');
  assert.equal(meta(japaneseHome), 'Home SEO description');
  const englishHome = await page('en');
  assert.equal(lede(englishHome), 'Description for en');
  assert.equal(meta(englishHome), 'Description for en');

  // The page's own image, then the image of its language.
  const ogImage = async (path: string) =>
    (await page(path)).match(/<meta property="og:image" content="([^"]*)"/)?.[1];
  for (const [path, image] of [
    ['', '/og-image/site-ja.png'],
    ['en', '/en/og-image/site.png'],
    ['articles', '/og-image/site-ja.png'],
    ['en/articles', '/en/og-image/site.png'],
    ['categories/design', '/og-image/site-ja.png'],
    ['en/categories/field-notes', '/en/og-image/site.png'],
    ['articles/local-first-writing-ritual', '/og-image/site-ja.png'],
    ['articles/headless-workflow', '/uploads/pages-to-light-1200.webp'],
    ['guide', '/og-image/site.png'],
  ]) {
    assert.equal(await ogImage(path), origin + image, path || 'home');
  }
});
