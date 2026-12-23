import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile, readdir, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { RequestListener } from 'node:http';
import type { AddressInfo } from 'node:net';
import { test } from 'node:test';
import type { TestContext } from 'node:test';
import { assertBuildDataSource, createSorusClient, resolveFixtureSet } from '../sorus-client.ts';
import { getSampleDemo } from '../sorus-design.ts';
import { getFrontDescription, getPageImage, localizeFrontSection } from '../sorus-front-section.ts';
import { assertSchema1, isArticle } from '../sorus-types.ts';
import type { Article, Page, SiteData } from '../sorus-types.ts';
import { resolveAssetUrl, resolveHtmlAssets } from '../sorus-url.ts';
import { unreadableDataUrls, unreadableMessage } from './unreadable-data-urls.ts';

const fixtures = new URL('../../../../fixtures/sample-site/', import.meta.url);

function useFixtureSet(t: TestContext, fixtureSet: ReturnType<typeof resolveFixtureSet>) {
  const previous = process.env.SORUS_FIXTURE_SET;
  process.env.SORUS_FIXTURE_SET = fixtureSet;
  t.after(() => {
    if (previous === undefined) delete process.env.SORUS_FIXTURE_SET;
    else process.env.SORUS_FIXTURE_SET = previous;
  });
}

async function serve(t: TestContext, handler: RequestListener): Promise<string> {
  const server = createServer(handler);
  await once(server.listen(0, '127.0.0.1'), 'listening');
  t.after(() => new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  return 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
}

test('resolveFixtureSet defaults to sample-site and accepts only known fixture sets', () => {
  assert.equal(resolveFixtureSet(), 'sample-site');
  assert.equal(resolveFixtureSet(''), 'sample-site');
  assert.equal(resolveFixtureSet('sample-site'), 'sample-site');
  assert.equal(resolveFixtureSet('minimal-site'), 'minimal-site');
  assert.throws(() => resolveFixtureSet('unknown-site'), /SORUS_FIXTURE_SET must be sample-site or minimal-site/);
});

test('a build accepts a data URL or the fixtures opt-in and rejects neither', () => {
  assert.doesNotThrow(() => assertBuildDataSource('https://data.example.com'));
  assert.doesNotThrow(() => assertBuildDataSource(undefined, '1'));
  for (const [dataUrl, useFixtures] of [[undefined, undefined], ['', ''], ['   ', '0']]) {
    assert.throws(() => assertBuildDataSource(dataUrl, useFixtures), /SORUS_USE_FIXTURES=1/);
  }
});

test('fixture client reads all schema 1 documents with paired details and local assets', async (t) => {
  useFixtureSet(t, 'sample-site');
  const client = createSorusClient({ useFixtures: true, dataUrl: 'https://unused.example.test' });
  assert.equal(client.isFixtureMode(), true);
  assert.equal(client.getDataOrigin(), '');
  assert.equal(createSorusClient({ dataUrl: '', useFixtures: false }).isFixtureMode(), true);

  const [site, articles, pages] = await Promise.all([client.getSite(), client.getArticles(), client.getPages()]);
  assert.deepEqual(site.languages.map(({ lang }) => lang), ['ja', 'en']);
  for (const { image } of site.languages) {
    assert.ok(image.path && (await stat(new URL('.' + image.path, fixtures))).size);
  }
  assert.deepEqual(site.front.sections.map(({ type }) => type), ['hero', 'cards', 'gallery', 'article_list']);
  assert.ok((await client.getPages()).items.some(({ lang, slug }) => lang === 'en' && slug === 'guide-en'));
  assert.ok((await client.getArticles()).items.some(({ lang }) => lang === 'en'));
  assert.ok(site.front.sections.some(({ link_url_en }) => link_url_en === '/en/guide-en'));
  assert.ok(site.front.sections.some(({ secondary_url_en }) => secondary_url_en === '/en/articles'));
  assert.ok(pages.items.some((item) => item.lang === 'ja' && item.parent_slug === 'guide'));
  assert.ok(pages.items.some((item) => item.lang === 'en' && item.parent_slug === 'guide-en'));
  assert.ok(articles.items.every((item, index) => index === 0 ||
    item.published_at <= articles.items[index - 1].published_at));

  const details: (Article | Page)[] = [
    ...await Promise.all(articles.items.map(({ slug }) => client.getArticle(slug))),
    ...await Promise.all(pages.items.map(({ slug }) => client.getPage(slug))),
  ];
  const files = (await readdir(new URL('api-data/', fixtures), { recursive: true }))
    .filter((name) => name.endsWith('.json'));
  assert.equal(files.length, details.length + 3);
  for (const file of files) {
    assertSchema1(JSON.parse(await readFile(new URL('api-data/' + file.replaceAll('\\', '/'), fixtures), 'utf8')), file);
  }

  const featured = details.find((detail) => detail.slug === 'headless-workflow');
  assert.ok(featured && isArticle(featured));
  assert.deepEqual(featured.needs, { math: true, mermaid: true });
  assert.ok(featured.scholarly?.doi);
  assert.ok(featured.html.includes(String.raw`<span class="math-inline">\(E=mc^2\)</span>`));
  assert.ok(featured.html.includes('<pre class="mermaid">flowchart LR\n  A[SORUS] --&gt; B["/api-data/*.json"]\n  B --&gt; C[Webサイト]\n</pre>'));

  for (const detail of details) {
    for (const { id } of detail.headings) assert.ok(detail.html.includes('id="' + id + '"'));
    for (const translation of detail.translations) {
      assert.ok(details.some((peer) => peer.slug === translation.slug &&
        peer.lang === translation.lang && peer.path === translation.path));
    }
    for (const attachment of detail.attachments) {
      assert.ok(attachment.path?.startsWith('/attachments/'));
      assert.equal((await stat(new URL('.' + attachment.path, fixtures))).size, attachment.size);
    }
    const paths = [
      detail.seo.image.path, detail.image?.src,
      ...detail.image?.srcset?.split(', ').map((item) => item.split(' ')[0]) ?? [],
    ];
    for (const path of paths) if (path) assert.ok((await stat(new URL('.' + path, fixtures))).size);
  }
  await assert.rejects(client.getPage('../site'), /one URL segment/);
});

test('localizeFrontSection applies optional English fields and leaves other languages unchanged', () => {
  const section = {
    type: 'hero' as const,
    title: '日本語見出し', title_en: 'English heading',
    link_url: '/guide', link_url_en: '/en/guide-en',
    link_label: '案内', link_label_en: 'About this site',
    secondary_url: '/articles', secondary_url_en: '/en/articles',
    secondary_label: '記事', secondary_label_en: 'Articles',
  };
  assert.deepEqual(localizeFrontSection(section, 'en'), {
    ...section, title: 'English heading', link_url: '/en/guide-en', link_label: 'About this site',
    secondary_url: '/en/articles', secondary_label: 'Articles',
  });
  const withoutEnglish = { type: 'hero' as const, title: 'Japanese', link_url: '/guide', link_label: '案内' };
  assert.deepEqual(localizeFrontSection(withoutEnglish, 'en'), withoutEnglish);
  const emptyEnglish = { ...withoutEnglish, title_en: '', link_url_en: '', link_label_en: '' };
  assert.deepEqual(localizeFrontSection(emptyEnglish, 'en'), emptyEnglish);
  assert.deepEqual(localizeFrontSection(section, 'ja'), section);
  const external = { ...section, link_url_en: 'https://example.com/en' };
  assert.equal(localizeFrontSection(external, 'en').link_url, 'https://example.com/en');
});

test('localizeFrontSection supplies localized labels only for links with empty labels', () => {
  const hero = { type: 'hero' as const, link_url: '/guide', secondary_url: '/details' };
  assert.equal(localizeFrontSection(hero, 'ja').link_label, '詳しく見る');
  assert.equal(localizeFrontSection(hero, 'ja').secondary_label, '詳細を見る');
  assert.equal(localizeFrontSection(hero, 'en').link_label, 'Learn more');
  assert.equal(localizeFrontSection(hero, 'en').secondary_label, 'View details');
  assert.equal(localizeFrontSection({ type: 'gallery', link_url: '/gallery' }, 'ja').link_label, 'すべて見る');
  assert.equal(localizeFrontSection({ type: 'gallery', link_url: '/gallery' }, 'en').link_label, 'View all');
  assert.equal(localizeFrontSection({ type: 'hero' }, 'en').link_label, undefined);
  assert.equal(localizeFrontSection({ type: 'hero', link_url: '/guide', link_label: 'Existing' }, 'en').link_label, 'Existing');
});

test('getFrontDescription falls back from the excerpt to the language and then the site description', () => {
  const site = {
    site: { description: 'Site' },
    languages: [{ lang: 'ja', name: 'Japanese' }, { lang: 'en', name: 'English', description: 'In English' }],
  } as SiteData;
  assert.equal(getFrontDescription(site, 'en', { excerpt: 'Excerpt' }), 'Excerpt');
  assert.equal(getFrontDescription(site, 'en', { excerpt: '' }), 'In English');
  assert.equal(getFrontDescription(site, 'en'), 'In English');
  assert.equal(getFrontDescription(site, 'ja'), 'Site');
  site.languages[1].description = '';
  assert.equal(getFrontDescription(site, 'en'), 'Site');
});

test('getPageImage falls back from the page image to the image of the language', () => {
  const site = {
    site: { image: { path: '/og-image/site-wide.png' } },
    languages: [
      { lang: 'ja', name: 'Japanese', image: { path: '/og-image/site.png' } },
      { lang: 'en', name: 'English', image: { url: 'https://cdn.example.test/en.png' } },
    ],
  } as SiteData;
  const page = (image: object) => ({ seo: { description: '', image } });
  assert.equal(getPageImage(site, 'en', page({ path: '/uploads/own.png' })), '/uploads/own.png');
  assert.equal(getPageImage(site, 'en', page({ url: 'https://example.test/own.png' })), 'https://example.test/own.png');
  assert.equal(getPageImage(site, 'en', page({})), 'https://cdn.example.test/en.png');
  assert.equal(getPageImage(site, 'en'), 'https://cdn.example.test/en.png');
  assert.equal(getPageImage(site, 'ja'), '/og-image/site.png');
  site.languages[0].image = {};
  assert.equal(getPageImage(site, 'ja'), undefined);
});

test('fixture client reads a Japanese-only minimal site with no articles', async (t) => {
  useFixtureSet(t, 'minimal-site');
  const client = createSorusClient({ useFixtures: true });
  const [site, articles, pages] = await Promise.all([client.getSite(), client.getArticles(), client.getPages()]);
  assert.equal(site.schema, 1);
  assert.deepEqual(site, JSON.parse(await readFile(new URL('../minimal-site/api-data/site.json', fixtures), 'utf8')));
  assert.deepEqual(site.languages.map(({ lang }) => lang), ['ja']);
  assert.deepEqual(articles, { schema: 1, items: [] });
  assert.equal(pages.schema, 1);
  assert.deepEqual(pages.items.map(({ slug }) => slug), ['about', 'contact']);

  const details = await Promise.all(pages.items.map(({ slug }) => client.getPage(slug)));
  assert.deepEqual(details.map(({ schema, slug, lang, title, path }) => ({ schema, slug, lang, title, path })),
    pages.items.map(({ slug, lang, title, path }) => ({ schema: 1, slug, lang, title, path })));

  const imagePath = site.site.image.path;
  assert.ok(imagePath?.startsWith('/og-image/'));
  const minimalFixtures = new URL('../minimal-site/', fixtures);
  const image = await stat(new URL('.' + imagePath, minimalFixtures));
  assert.ok(image.isFile() && image.size > 0);
});

test('demo localizes sample-site copy and preserves the published and preview documents', async (t) => {
  useFixtureSet(t, 'sample-site');
  t.mock.method(globalThis, 'fetch', async (input: URL) => {
    const file = input.pathname.startsWith('/_preview/') ? '/api-data/pages/home.json' : input.pathname;
    return new Response(await readFile(new URL('.' + file, fixtures), 'utf8'));
  });
  const previousSample = process.env.SORUS_SAMPLE;
  process.env.SORUS_SAMPLE = 'momiji';
  t.after(() => {
    if (previousSample === undefined) delete process.env.SORUS_SAMPLE;
    else process.env.SORUS_SAMPLE = previousSample;
  });

  const demo = getSampleDemo('momiji')!;
  const local = createSorusClient({ useFixtures: true });
  const raw = createSorusClient({ useFixtures: true, demo: false });
  const publicSite = createSorusClient({ dataUrl: 'https://data.example.test', useFixtures: false });
  const localSite = await local.getSite();
  assert.equal(localSite.site.name, demo.ja.name);
  assert.deepEqual(localSite.languages.map(({ name }) => name), [demo.ja.name, demo.en.name]);
  assert.deepEqual(localSite.languages.map(({ description }) => description), [demo.ja.lede, demo.en.lede]);
  assert.deepEqual(await publicSite.getSite(), await raw.getSite());

  const pages = await local.getPages();
  const rawPages = await raw.getPages();
  for (const [lang, otherLang, slug, otherSlug] of [
    ['ja', 'en', 'home', 'home-en'], ['en', 'ja', 'home-en', 'home'],
  ] as const) {
    const page = await local.getPage(slug);
    const original = await raw.getPage(slug);
    assert.equal(page.title, demo[lang].title);
    assert.equal(page.excerpt, demo[lang].lede);
    assert.equal(page.seo.description, demo[lang].lede);
    assert.equal(page.html, original.html);
    assert.ok(page.translations.some(peer => peer.slug === otherSlug && peer.title === demo[otherLang].title));
    assert.equal(pages.items.find(item => item.slug === slug)?.title, page.title);
    assert.equal(pages.items.find(item => item.slug === slug)?.excerpt, page.excerpt);
    assert.deepEqual(await publicSite.getPage(slug), original);
  }
  assert.deepEqual(await publicSite.getPages(), rawPages);
  assert.deepEqual(await local.getPage('guide'), await raw.getPage('guide'));
  assert.deepEqual(await local.fetchPreview('http://localhost/_preview/draft.json'), {
    kind: 'page', data: await raw.getPage('home'), assetOrigin: 'http://localhost',
  });
});

test('HTTP client uses the five endpoints, encodes slugs, and requests JSON', async (t) => {
  const site = await createSorusClient({ useFixtures: true }).getSite();
  const requested: unknown[] = [];
  const origin = await serve(t, (request, response) => {
    requested.push([request.url, request.headers.accept]);
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify(request.url === '/published/api-data/site.json' ? site : { schema: 1, items: [] }));
  });

  const client = createSorusClient({ dataUrl: origin + '/published/api-data/site.json', useFixtures: false });
  assert.equal(client.getDataOrigin(), origin + '/published');
  assert.equal(client.isFixtureMode(), false);
  assert.deepEqual(await client.getSite(), site);
  assert.deepEqual(await client.getArticles(), { schema: 1, items: [] });
  await client.getArticle('日本語');
  await client.getPages();
  await client.getPage('a b');
  assert.deepEqual(requested, [
    ['/published/api-data/site.json', 'application/json'],
    ['/published/api-data/articles.json', 'application/json'],
    ['/published/api-data/articles/%E6%97%A5%E6%9C%AC%E8%AA%9E.json', 'application/json'],
    ['/published/api-data/pages.json', 'application/json'],
    ['/published/api-data/pages/a%20b.json', 'application/json'],
  ]);
});

test('getSite identifies missing and invalid fields in site.json', async (t) => {
  let site: unknown = { schema: 1, menu: [], footer_menu: [] };
  const origin = await serve(t, (_request, response) => response.end(JSON.stringify(site)));
  const client = createSorusClient({ dataUrl: origin, useFixtures: false });
  await assert.rejects(client.getSite(), {
    message: 'SORUS /api-data/site.json has missing or invalid fields: site, languages, front, categories.',
  });

  site = {
    schema: 1,
    site: { name: 'Example', description: '', image: {} },
    languages: [],
    menu: [{ label: 'Menu group', children: [{ path: '/about' }] }],
    footer_menu: null,
    front: { pages: [], sections: [{ type: 'article_list', article_tag: 123 }] },
    categories: [],
  };
  await assert.rejects(client.getSite(), {
    message: 'SORUS /api-data/site.json has missing or invalid fields: menu, footer_menu, front.',
  });

  for (const language of [
    { lang: 'ja', name: 'Example', description: 123, image: {} },
    { lang: 'ja', name: 'Example' },
    { lang: 'ja', name: 'Example', image: { path: 123 } },
  ]) {
    site = {
      schema: 1,
      site: { name: 'Example', description: '', image: {} },
      languages: [language],
      menu: [],
      footer_menu: [],
      front: { pages: [], sections: [] },
      categories: [],
    };
    await assert.rejects(client.getSite(), {
      message: 'SORUS /api-data/site.json has missing or invalid fields: languages.',
    });
  }
});

test('public assets resolve against both a subpath and a site root', () => {
  const origin = 'https://example.test';
  const html = '<img src="/uploads/cover.jpg" srcset="/uploads/cover-small.jpg 480w, /uploads/cover.jpg 960w">' +
    '<a href="/attachments/notes.pdf">Notes</a>';

  for (const base of [origin + '/published', origin]) {
    const dataOrigin = createSorusClient({ dataUrl: base, useFixtures: false }).getDataOrigin();
    assert.equal(dataOrigin, base);
    assert.equal(resolveAssetUrl('/og-image/cover.png', dataOrigin), base + '/og-image/cover.png');
    assert.equal(resolveHtmlAssets(html, dataOrigin),
      `<img src="${base}/uploads/cover.jpg" srcset="${base}/uploads/cover-small.jpg 480w, ${base}/uploads/cover.jpg 960w">` +
      `<a href="${base}/attachments/notes.pdf">Notes</a>`);
  }
});

test('unreadable data URLs are refused before connecting, without repeating the value', (t) => {
  const request = t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('fetch failed'); });
  for (const dataUrl of unreadableDataUrls) {
    assert.throws(() => createSorusClient({ dataUrl, useFixtures: false }), { message: unreadableMessage }, dataUrl);
  }
  assert.equal(request.mock.callCount(), 0);
});

test('normalizes readable data URLs', () => {
  for (const [dataUrl, origin] of [
    ['data.example.com', 'https://data.example.com'],
    ['data.example.com/blog', 'https://data.example.com/blog'],
    [' HTTPS://Example.org// ', 'https://example.org'],
    ['https://example.org/blog/api-data/', 'https://example.org/blog'],
    ['https://example.org/api-data/site.json', 'https://example.org'],
    ['https://example.org/~me/my_site-1.0/', 'https://example.org/~me/my_site-1.0'],
    ['https://example.org/ブログ・日記', 'https://example.org/%E3%83%96%E3%83%AD%E3%82%B0%E3%83%BB%E6%97%A5%E8%A8%98'],
    ['https://example.org/%E3%83%96%E3%83%AD%E3%82%B0/a%20b', 'https://example.org/%E3%83%96%E3%83%AD%E3%82%B0/a%20b'],
    ['https://日本語.example', 'https://xn--wgv71a119e.example'],
    ['http://localhost:4321', 'http://localhost:4321'],
    ['localhost:4321/api-data/', 'https://localhost:4321'],
    ['http://127.0.0.1:8080/blog', 'http://127.0.0.1:8080/blog'],
    ['http://[::1]:8080', 'http://[::1]:8080'],
    ['http://sorus_web:8080', 'http://sorus_web:8080'],
  ]) {
    assert.equal(createSorusClient({ dataUrl, useFixtures: false }).getDataOrigin(), origin, dataUrl);
  }
});

test('every data error names the endpoint that was read and the setting', async (t) => {
  const client = createSorusClient({ dataUrl: 'example.org/blog/api-data/', useFixtures: false });
  let respond = (): Response => { throw new TypeError('fetch failed'); };
  t.mock.method(globalThis, 'fetch', async () => respond());
  const rejects = (reason: RegExp) => assert.rejects(client.getArticles(), (error: Error) => {
    assert.ok(error.message.startsWith('https://example.org/blog/api-data/articles.json '), error.message);
    assert.match(error.message, reason);
    assert.match(error.message, /SORUS_DATA_URL/);
    return true;
  });
  await rejects(/接続できません/);
  respond = () => new Response('', { status: 500 });
  await rejects(/HTTP 500/);
  respond = () => new Response('<html>');
  await rejects(/公開 JSON を読み取れません/);
  respond = () => new Response('{}');
  await rejects(/schema: 1.*https:\/\/example\.org\/blog\/api-data\/site\.json を確認/);
});

test('non-SORUS JSON errors identify the endpoint and data setting', async (t) => {
  const origin = await serve(t, (_, response) => response.end('{"ok":true}'));
  const client = createSorusClient({ dataUrl: origin, useFixtures: false });
  await assert.rejects(client.getSite(), (error: Error) =>
    error.message.startsWith(origin + '/api-data/site.json ') && /schema: 1.*SORUS_DATA_URL/.test(error.message));
});

test('public data rejects unsupported schemas and non-success status codes', async (t) => {
  const origin = await serve(t, (request, response) => {
    if (request.url === '/api-data/pages/missing.json') response.statusCode = 404;
    response.end(JSON.stringify({ schema: 2, items: [] }));
  });
  const client = createSorusClient({ dataUrl: origin, useFixtures: false });
  await assert.rejects(client.getSite(), /schema: 1.*SORUS_DATA_URL/);
  await assert.rejects(client.getArticles(), /schema: 1/);
  await assert.rejects(client.getArticle('one'), /schema: 1/);
  await assert.rejects(client.getPages(), /schema: 1/);
  await assert.rejects(client.getPage('one'), /schema: 1/);
  await assert.rejects(client.getPage('missing'), /127\.0\.0\.1:\d+.*HTTP 404.*SORUS_DATA_URL/);
  for (const value of [null, [], {}, { schema: '1' }]) {
    assert.throws(() => assertSchema1(value, 'document'), /document must have schema: 1/);
  }
});

test('preview detects both detail types and uses the loopback asset origin', async (t) => {
  const client = createSorusClient({ useFixtures: true });
  const article = await client.getArticle('headless-workflow');
  const page = await client.getPage('home');
  const { author, scholarly, category, ...minimalArticle } = article;
  const requests: unknown[] = [];
  const origin = await serve(t, (request, response) => {
    requests.push(request.headers.accept);
    response.end(JSON.stringify(request.url === '/_preview/article.json' ? minimalArticle : page));
  });
  assert.deepEqual(await client.fetchPreview(origin + '/_preview/article.json'), {
    kind: 'article', data: minimalArticle, assetOrigin: origin,
  });
  assert.deepEqual(await client.fetchPreview(origin + '/_preview/page.json'), {
    kind: 'page', data: page, assetOrigin: origin,
  });
  assert.deepEqual(requests, ['application/json', 'application/json']);
});

test('preview rejects redirects before fetching a target and rejects invalid documents', async (t) => {
  const client = createSorusClient({ useFixtures: true });
  const article = await client.getArticle('headless-workflow');
  const page = await client.getPage('getting-started');
  const requests: unknown[] = [];
  const origin = await serve(t, (request, response) => {
    requests.push(request.url);
    switch (request.url) {
      case '/_preview/redirect.json':
        response.writeHead(302, { Location: '/_preview/target.json' }).end();
        break;
      case '/_preview/version.json':
        response.end(JSON.stringify({ ...article, schema: 2 }));
        break;
      case '/_preview/list.json':
        response.end(JSON.stringify({ schema: 1, items: [] }));
        break;
      case '/_preview/bad-body.json':
        response.end(JSON.stringify({ ...article, needs: { math: true } }));
        break;
      case '/_preview/bad-page.json':
        response.end(JSON.stringify({ ...page, sort_order: '1' }));
        break;
      default:
        response.writeHead(404).end();
    }
  });
  await assert.rejects(client.fetchPreview(origin + '/_preview/redirect.json'));
  assert.deepEqual(requests, ['/_preview/redirect.json']);
  await assert.rejects(client.fetchPreview(origin + '/_preview/target.json?bad'), /Invalid SORUS preview URL/);
  assert.deepEqual(requests, ['/_preview/redirect.json']);
  await assert.rejects(client.fetchPreview(origin + '/_preview/version.json'), /schema: 1/);
  await assert.rejects(client.fetchPreview(origin + '/_preview/list.json'), /Invalid SORUS preview document/);
  await assert.rejects(client.fetchPreview(origin + '/_preview/bad-body.json'), /Invalid SORUS preview document/);
  await assert.rejects(client.fetchPreview(origin + '/_preview/bad-page.json'), /Invalid SORUS preview page/);
  await assert.rejects(client.fetchPreview(origin + '/_preview/expired.json'), /HTTP 404/);
});
