import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createSorusClient } from '../sorus-client.ts';
import { buildArticlePath } from '../sorus-tree.ts';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const fixtureEnv = {
  SORUS_DATA_URL: '',
  SORUS_USE_FIXTURES: '1',
  SORUS_FIXTURE_SET: 'sample-site',
  SORUS_SAMPLE: 'kenchiku',
  ASTRO_TELEMETRY_DISABLED: '1',
};
const property = (html: string | undefined, name: 'title' | 'image') =>
  html?.match(new RegExp(`--article-${name}-transition: ?([\\w-]+)`))?.[1];

test('built list and detail pages share view transition names for the same article', async (t) => {
  // Build beside dependencies so the prerender can resolve them, without touching dist/.
  await mkdir(join(root, 'node_modules/.cache'), { recursive: true });
  const outDir = await mkdtemp(join(root, 'node_modules/.cache/view-transition-'));
  t.after(() => rm(outDir, { recursive: true, force: true }));
  const build = spawnSync(process.execPath, [join(root, 'node_modules/astro/bin/astro.mjs'), 'build', '--outDir', outDir], {
    cwd: root,
    env: { ...process.env, ...fixtureEnv },
    encoding: 'utf8',
    timeout: 120_000,
  });
  assert.equal(build.status, 0, build.stdout + build.stderr);
  const page = (path: string) => readFile(join(outDir, path, 'index.html'), 'utf8');

  const { items } = await createSorusClient({ useFixtures: true }).getArticles();
  assert.ok(items.some((item) => item.image) && items.some((item) => !item.image), 'fixtures cover both cases');

  for (const { slug, lang, image } of items) {
    const path = buildArticlePath(lang, slug);
    const listing = await page(lang === 'ja' ? 'articles' : `${lang}/articles`);
    const card = listing.match(/<article class="card[ "][\s\S]*?<\/article>/g)
      ?.find((html) => html.includes(`href="${path}"`));
    const detail = await page(path);
    // Match the elements that motion.css selects, so a property on any other element does not count.
    const names = (html: string | undefined, img: RegExp, heading: RegExp) => ({
      title: property(html?.match(heading)?.[0], 'title'),
      image: property(html?.match(img)?.[0], 'image'),
    });
    const listed = names(card, /<article class="card[^>]*>\s*<img [^>]*>/, /<h2 class="card-title[^>]*>/);
    const shown = names(detail, /<img class="document-image[^>]*>/, /<header class="document-header[^>]*>[\s\S]*?<h1[^>]*>/);

    assert.ok(listed.title, `${slug}: the card title is named`);
    assert.deepEqual(shown, listed, `${slug}: list and detail names match`);
    assert.equal(Boolean(listed.image), Boolean(image), `${slug}: only an article with an image names one`);
    if (!image) assert.doesNotMatch(card! + detail, /--article-image-transition: ?sorus-/);
  }

  const assets = await readdir(join(outDir, '_astro'));
  const css = (await Promise.all(assets.filter((name) => name.endsWith('.css'))
    .map((name) => readFile(join(outDir, '_astro', name), 'utf8')))).join('') + await page('articles');
  assert.match(css, /\.card>img,\s*\.document-image\)\{view-transition-name:var\(--article-image-transition,\s*none\)/);
  assert.match(css, /\.card-title,\s*\.document-header h1\)\{view-transition-name:var\(--article-title-transition,\s*none\)/);
});

test('a draft preview of an article with an image gets no view transition names', async (t) => {
  // Drafts are only rendered by the dev server, so there is no build output to inspect.
  const client = createSorusClient({ useFixtures: true });
  const draft = await client.getArticle('architectural-grid-notes');
  assert.ok(draft.image);
  const desktop = createServer((_request, response) => response.end(JSON.stringify(draft)));
  await once(desktop.listen(0, '127.0.0.1'), 'listening');
  t.after(() => new Promise((resolve) => desktop.close(resolve)));

  // node --test runs each file in its own process, so this does not leak into other tests.
  Object.assign(process.env, fixtureEnv);
  const { dev } = await import('astro');
  const astro = await dev({ root, logLevel: 'silent', server: { host: '127.0.0.1', port: 0, open: false } });
  t.after(() => astro.stop());

  const url = new URL('/preview', `http://127.0.0.1:${astro.address.port}`);
  url.searchParams.set('sorus_preview', `http://127.0.0.1:${(desktop.address() as AddressInfo).port}/_preview/draft.json`);
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.ok(html.includes('draft-badge') && html.includes('document-image'), 'the draft rendered with its image');
  assert.doesNotMatch(html, /--article-(title|image)-transition: ?sorus-/);
});
