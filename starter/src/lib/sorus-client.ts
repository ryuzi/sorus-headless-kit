import { readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDesignPreset, getSampleDemo, type SampleDemo } from './sorus-design.ts';
import { assertSchema1, isArticle } from './sorus-types.ts';
import type { Article, ArticleItem, List, Page, PageItem, PreviewDocument, SiteData } from './sorus-types.ts';
import { validatePreviewUrl } from './sorus-url.ts';

declare const __SORUS_FIXTURE_DIR__: string | undefined;

export function resolveFixtureSet(raw?: string): 'sample-site' | 'minimal-site' {
  const value = raw?.trim() || 'sample-site';
  if (value === 'sample-site' || value === 'minimal-site') return value;
  throw new Error('SORUS_FIXTURE_SET must be sample-site or minimal-site.');
}

/** A build publishes its data, so the sample site must be chosen on purpose. Dev shows it by default. */
export function assertBuildDataSource(dataUrl?: string, useFixtures?: string): void {
  if (dataUrl?.trim() || useFixtures === '1') return;
  throw new Error([
    '公開する内容の取得先がないため、ビルドを中止しました。次のどちらかを設定してから、もう一度ビルドしてください。',
    '- 自分のサイトを公開する: SORUS_DATA_URL=https://data.example.com（/api-data/ より前の URL）',
    '- サンプルサイトをビルドする: SORUS_USE_FIXTURES=1',
    '設定する場所は starter/.env か、公開先のビルド時の環境変数です。',
  ].join('\n'));
}

export type SorusClientOptions = {
  dataUrl?: string;
  useFixtures?: boolean;
  demo?: boolean;
};

export type PreviewResult =
  | { kind: 'article'; data: Article; assetOrigin: string }
  | { kind: 'page'; data: Page; assetOrigin: string };

export type SorusClient = {
  getDataOrigin(): string;
  isFixtureMode(): boolean;
  getSite(): Promise<SiteData>;
  getArticles(): Promise<List<ArticleItem>>;
  getArticle(slug: string): Promise<Article>;
  getPages(): Promise<List<PageItem>>;
  getPage(slug: string): Promise<Page>;
  fetchPreview(rawPreviewUrl: string): Promise<PreviewResult>;
};

const dataHint = 'starter/.env の SORUS_DATA_URL に /api-data/ より前の URL を指定してください（例 https://data.example.com）。';

// Optional scheme, host, optional port, then path segments of plain characters. Full-width punctuation
// (%EF%BC… when escaped) is excluded. A host named http or https is a mistyped scheme.
const dataUrlPattern = /^(https?:\/\/)?(?!https?(?:[:/]|$))(?:[\p{L}\p{M}\p{N}・._-]+|\[[\da-f:.]+\])(?::\d+)?(?:\/(?:[\p{L}\p{M}\p{N}・._~+-]|%20|%(?!EF%B[89C])[89A-F][\dA-F])+)*\/*$/iu;

/** Logs and errors may show only the URL returned here. A refused value may hold secrets, so it is never repeated. */
export function readDataRoot(dataUrl: string): URL {
  const match = dataUrlPattern.exec(dataUrl);
  const url = match && URL.parse(match[1] ? dataUrl : 'https://' + dataUrl);
  if (!url) throw new Error('SORUS_DATA_URL を読み取れません。' + dataHint);
  url.pathname = url.pathname.replace(/\/+$/, '').replace(/\/api-data(?:\/site\.json)?$/, '') + '/';
  return url;
}

function slugFilename(slug: string): string {
  if (!slug || /[/\\:\x00-\x1f\x7f]/.test(slug)) {
    throw new Error('SORUS requires a slug in one URL segment.');
  }
  return slug + '.json';
}

type JsonObject = Record<string, unknown>;

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasStrings(value: JsonObject, ...keys: string[]): boolean {
  return keys.every((key) => typeof value[key] === 'string');
}

function optionalStrings(value: JsonObject, ...keys: string[]): boolean {
  return keys.every((key) => !(key in value) || typeof value[key] === 'string');
}

function isLink(value: unknown): value is JsonObject {
  return isObject(value) && optionalStrings(value, 'path', 'url');
}

function isImage(value: unknown): boolean {
  return isObject(value) && hasStrings(value, 'src', 'alt') &&
    optionalStrings(value, 'srcset', 'sizes') &&
    ['width', 'height'].every((key) => !(key in value) || Number.isInteger(value[key]));
}

function isObjectList(value: unknown, check: (entry: JsonObject) => boolean): boolean {
  return Array.isArray(value) && value.every((entry: unknown) => isObject(entry) && check(entry));
}

function isMenu(value: unknown): boolean {
  return isObjectList(value, (entry) => isLink(entry) && hasStrings(entry, 'label') &&
    optionalStrings(entry, 'lang') && (!('children' in entry) || isMenu(entry.children)));
}

// getJson checks the schema before passing site.json to this validator.
function readSiteData(data: JsonObject): SiteData {
  const { site, languages, menu, footer_menu, front, categories } = data;
  const valid = {
    site: isObject(site) && hasStrings(site, 'name', 'description') &&
      optionalStrings(site, 'base_url', 'copyright') && isLink(site.image),
    languages: isObjectList(languages, (entry) => isLink(entry) && hasStrings(entry, 'lang', 'name') &&
      optionalStrings(entry, 'description') && isLink(entry.image)),
    menu: isMenu(menu),
    footer_menu: isMenu(footer_menu),
    front: isObject(front) &&
      isObjectList(front.pages, (entry) => hasStrings(entry, 'lang', 'slug')) &&
      isObjectList(front.sections, (entry) => hasStrings(entry, 'type') &&
        optionalStrings(entry, 'tag', 'title', 'title_en', 'layout', 'link_url', 'link_label',
          'link_url_en', 'link_label_en', 'secondary_url', 'secondary_label',
          'secondary_url_en', 'secondary_label_en', 'article_tag') &&
        (!('limit' in entry) || Number.isInteger(entry.limit)) &&
        (!('pages' in entry) || (Array.isArray(entry.pages) &&
          entry.pages.every((slug: unknown) => typeof slug === 'string')))),
    categories: isObjectList(categories, (entry) => isLink(entry) &&
      hasStrings(entry, 'lang', 'name', 'slug') && optionalStrings(entry, 'description')),
  };
  const invalid = Object.entries(valid).filter(([, ok]) => !ok).map(([key]) => key);
  if (invalid.length > 0) {
    throw new Error('SORUS /api-data/site.json has missing or invalid fields: ' + invalid.join(', ') + '.');
  }
  return data as SiteData;
}

function hasPreviewBody(data: JsonObject): boolean {
  return hasStrings(data, 'html') &&
    isObject(data.needs) && typeof data.needs.math === 'boolean' &&
    typeof data.needs.mermaid === 'boolean' &&
    isObject(data.seo) && hasStrings(data.seo, 'description') && isLink(data.seo.image) &&
    isObjectList(data.headings, (entry) => hasStrings(entry, 'text', 'id') &&
      Number.isInteger(entry.level)) &&
    isObjectList(data.attachments, (entry) => isLink(entry) &&
      hasStrings(entry, 'filename', 'mime_type') && Number.isInteger(entry.size)) &&
    isObjectList(data.translations, (entry) => isLink(entry) &&
      hasStrings(entry, 'lang', 'slug', 'title'));
}

function hasArticleFields(data: JsonObject): boolean {
  return (!('category' in data) || (isLink(data.category) && hasStrings(data.category, 'name', 'slug'))) &&
    (!('author' in data) || (isObject(data.author) && hasStrings(data.author, 'name'))) &&
    (!('scholarly' in data) || (
      isObject(data.scholarly) &&
      optionalStrings(data.scholarly, 'doi', 'doi_url', 'journal_name', 'conference_name') &&
      (!('co_authors' in data.scholarly) || (Array.isArray(data.scholarly.co_authors) &&
        data.scholarly.co_authors.every((name: unknown) => typeof name === 'string')))
    ));
}

function readPreviewDocument(data: unknown): PreviewDocument {
  assertSchema1(data, 'SORUS preview response');
  if (!isLink(data) ||
      !hasStrings(data, 'slug', 'lang', 'title', 'excerpt', 'published_at', 'updated_at') ||
      ('image' in data && !isImage(data.image)) || !hasPreviewBody(data)) {
    throw new Error('Invalid SORUS preview document.');
  }

  if ('sort_order' in data || 'parent_slug' in data) {
    if (!Number.isInteger(data.sort_order) || !optionalStrings(data, 'parent_slug')) {
      throw new Error('Invalid SORUS preview page fields.');
    }
  } else if (!hasArticleFields(data)) {
    throw new Error('Invalid SORUS preview article fields.');
  }
  return data as PreviewDocument;
}

function applySampleDemo(data: JsonObject, [, file, detail]: string[], demo: SampleDemo): JsonObject {
  const withLocalizedCopy = <T extends { lang: string }>(item: T, fields: (copy: SampleDemo['ja']) => object) => {
    const copy = item.lang === 'ja' || item.lang === 'en' ? demo[item.lang] : undefined;
    return copy ? { ...item, ...fields(copy) } : item;
  };
  function frontCopy<T extends { lang: string; path?: string }>(item: T) {
    return item.path === '/' || item.path === '/en/'
      ? withLocalizedCopy(item, ({ title, lede }) => ({ title, excerpt: lede }))
      : item;
  }

  if (file === 'site.json') {
    const site = readSiteData(data);
    return {
      ...site,
      site: { ...site.site, name: demo.ja.name, description: demo.ja.lede },
      languages: site.languages.map(language => withLocalizedCopy(language, ({ name, lede }) => ({ name, description: lede }))),
    };
  }
  if (file === 'pages.json') {
    const pages = data as List<PageItem>;
    return { ...pages, items: pages.items.map(frontCopy) };
  }
  if (file === 'pages' && detail) {
    const page = data as Page;
    const front = frontCopy(page);
    if (front === page) return data;
    return {
      ...front,
      seo: { ...page.seo, description: front.excerpt },
      translations: page.translations.map(translation => {
        const { title } = frontCopy(translation);
        return { ...translation, title };
      }),
    };
  }
  return data;
}

export function createSorusClient(options: SorusClientOptions = {}): SorusClient {
  const env = import.meta.env;
  const dataUrl = (options.dataUrl ?? process.env.SORUS_DATA_URL ?? env?.SORUS_DATA_URL ?? '').trim();
  const useFixtures = options.useFixtures ??
    ((process.env.SORUS_USE_FIXTURES ?? env?.SORUS_USE_FIXTURES) === '1');
  const dataRoot = useFixtures || !dataUrl ? undefined : readDataRoot(dataUrl);

  async function getJson<T>(...segments: string[]): Promise<T> {
    const label = 'SORUS /' + segments.join('/');
    let data: unknown;
    if (dataRoot) {
      const path = segments.map(encodeURIComponent).join('/');
      const endpoint = new URL(path, dataRoot);
      const failure = (reason: string) => new Error(endpoint.href + ' ' + reason + ' ' + dataHint);
      const response = await fetch(endpoint, { headers: { Accept: 'application/json' } })
        .catch(() => { throw failure('配信元に接続できません。'); });
      if (!response.ok) throw failure('HTTP ' + response.status + '。');
      data = await response.json().catch(() => { throw failure('公開 JSON を読み取れません。'); });
      try {
        assertSchema1(data, label);
      } catch {
        const sitePath = 'api-data/site.json';
        const check = path === sitePath ? '' : dataRoot.href + sitePath + ' を確認してください。';
        throw failure('SORUS の公開 JSON には最上位に schema: 1 が必要です。' + check);
      }
    } else {
      // Vite may move this module when bundling Astro's static renderer.
      const dir = typeof __SORUS_FIXTURE_DIR__ === 'undefined'
        ? fileURLToPath(new URL(`../../../fixtures/${resolveFixtureSet(process.env.SORUS_FIXTURE_SET ?? env?.SORUS_FIXTURE_SET)}/`, import.meta.url))
        : __SORUS_FIXTURE_DIR__;
      data = JSON.parse(await readFile(join(dir, ...segments), 'utf8'));
      assertSchema1(data, label);
      if (options.demo !== false && basename(dir) === 'sample-site') {
        const demo = getSampleDemo(getDesignPreset());
        if (demo) data = applySampleDemo(data as JsonObject, segments, demo);
      }
    }
    return data as T;
  }

  return {
    getDataOrigin: () => dataRoot ? dataRoot.href.slice(0, -1) : '',
    isFixtureMode: () => !dataRoot,
    getSite: () => getJson<JsonObject>('api-data', 'site.json').then(readSiteData),
    getArticles: () => getJson<List<ArticleItem>>('api-data', 'articles.json'),
    getArticle: async (slug) => getJson<Article>('api-data', 'articles', slugFilename(slug)),
    getPages: () => getJson<List<PageItem>>('api-data', 'pages.json'),
    getPage: async (slug) => getJson<Page>('api-data', 'pages', slugFilename(slug)),
    async fetchPreview(rawPreviewUrl) {
      const url = validatePreviewUrl(rawPreviewUrl);
      const response = await fetch(url, {
        redirect: 'error',
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('SORUS preview returned HTTP ' + response.status + '.');
      const data = readPreviewDocument(await response.json());
      const assetOrigin = url.origin;
      return isArticle(data)
        ? { kind: 'article', data, assetOrigin }
        : { kind: 'page', data, assetOrigin };
    },
  };
}
