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

// The sample site has no empty category and its front pages have excerpts, so publish a variant of it.
const overrides: Record<string, (data: any) => void> = {
  '/api-data/site.json': (site) => {
    const add = (lang: string, slug: string, name: string) => site.categories.push({
      lang, slug, name, description: `${name} description`, path: `${lang === 'ja' ? '' : '/' + lang}/categories/${slug}`,
    });
    add('ja', 'soon', 'Coming soon');
    // Japanese articles use this slug, but no English article does.
    add('en', 'design', 'Design');
    site.menu.push({ lang: 'ja', label: 'Coming soon', path: '/categories/soon' });
  },
  '/api-data/pages/home.json': (page) => { page.excerpt = ''; },
  '/api-data/pages/home-en.json': (page) => { page.excerpt = ''; },
};

test('builds category navigation and the front lede from the published site data', async (t) => {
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

  await mkdir(join(root, 'node_modules/.cache'), { recursive: true });
  const outDir = await mkdtemp(join(root, 'node_modules/.cache/site-data-'));
  t.after(() => rm(outDir, { recursive: true, force: true }));
  // Asynchronous, so that this process can keep answering the build's requests.
  await promisify(execFile)(process.execPath, [join(root, 'node_modules/astro/bin/astro.mjs'), 'build', '--outDir', outDir], {
    cwd: root,
    env: {
      ...process.env,
      SORUS_DATA_URL: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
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

  const description = async (file: string) =>
    JSON.parse(await readFile(new URL(`api-data/${file}`, fixtures), 'utf8'));
  const lede = (html: string) => html.match(/<div class="hero-copy"[\s\S]*?<p class="lede"[^>]*>([^<]*)<\/p>/)?.[1];
  assert.equal(lede(await page('')), (await description('site.json')).site.description);
  assert.equal(lede(await page('en')), (await description('pages/home-en.json')).seo.description);
});
