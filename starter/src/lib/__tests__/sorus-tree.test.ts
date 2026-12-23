import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSorusClient } from '../sorus-client.ts';
import {
  buildArticlePath,
  buildCategoryPath,
  buildPagePath,
  buildPageTree,
  filterArticlesByTag,
  findPageNodeBySlug,
  flattenPageTree,
  getLangPrefix,
  isFrontPage,
} from '../sorus-tree.ts';
import type { ArticleItem, PageItem } from '../sorus-types.ts';

function page(slug: string, fields: Partial<PageItem> = {}): PageItem {
  return {
    slug, lang: 'ja', title: slug, excerpt: '', sort_order: 0, published_at: '', updated_at: '',
    ...fields,
  };
}

test('filters articles by exact category slug, not name, and preserves their order', () => {
  const base = { lang: 'ja', excerpt: '', published_at: '', updated_at: '' };
  const articles: ArticleItem[] = [
    { ...base, slug: 'first', title: 'First', category: { name: 'お知らせ', slug: 'news' } },
    { ...base, slug: 'uncategorized', title: 'Uncategorized' },
    // Another category is named like the wanted slug.
    { ...base, slug: 'other', title: 'Other', category: { name: 'news', slug: 'newsletter' } },
    { ...base, slug: 'last', title: 'Last', category: { name: 'お知らせ', slug: 'news' } },
  ];
  for (const tag of [undefined, '', '  ']) assert.equal(filterArticlesByTag(articles, tag), articles);
  for (const tag of ['news', '  news  ']) {
    assert.deepEqual(filterArticlesByTag(articles, tag), [articles[0], articles[3]]);
  }
  for (const tag of ['News', 'お知らせ']) assert.deepEqual(filterArticlesByTag(articles, tag), []);
});

test('sorts roots and siblings and records the complete ancestry', () => {
  const pages = [
    page('child-z', { parent_slug: 'guide', sort_order: 3 }),
    page('grandchild', { parent_slug: 'child-a' }),
    page('guide', { sort_order: 1 }),
    page('child-b', { parent_slug: 'guide', sort_order: 2 }),
    page('home'),
    page('child-a', { parent_slug: 'guide', sort_order: 2 }),
    page('guide-en', { lang: 'en' }),
  ];
  const roots = buildPageTree(pages, 'ja');
  assert.deepEqual(roots.map(({ page }) => page.slug), ['home', 'guide']);
  assert.deepEqual(roots[1].children.map(({ page }) => page.slug), ['child-a', 'child-b', 'child-z']);
  assert.deepEqual(flattenPageTree(roots).map(({ page }) => page.slug), [
    'home', 'guide', 'child-a', 'grandchild', 'child-b', 'child-z',
  ]);
  const grandchild = findPageNodeBySlug(roots, 'grandchild');
  assert.deepEqual(grandchild?.ancestors.map(({ slug }) => slug), ['guide', 'child-a']);
  assert.equal(findPageNodeBySlug(roots, 'guide/child-a/grandchild'), undefined);
  assert.equal(findPageNodeBySlug(roots, 'guide-en'), undefined);
  assert.deepEqual(buildPageTree(pages, 'en').map(({ page }) => page.slug), ['guide-en']);
});

test('retains each cyclic, orphaned, or cross-language page exactly once', () => {
  const roots = buildPageTree([
    page('a', { parent_slug: 'b' }),
    page('b', { parent_slug: 'a' }),
    page('child', { parent_slug: 'a' }),
    page('self', { parent_slug: 'self' }),
    page('orphan', { parent_slug: 'unpublished' }),
    page('cross', { parent_slug: 'en-parent' }),
    page('en-parent', { lang: 'en' }),
  ], 'ja');
  assert.deepEqual(roots.map(({ page }) => page.slug), ['a', 'cross', 'orphan', 'self']);
  assert.deepEqual(flattenPageTree(roots).map(({ page }) => page.slug), [
    'a', 'b', 'child', 'cross', 'orphan', 'self',
  ]);
});

test('builds flat paths and encodes language and slug segments', async () => {
  const site = await createSorusClient({ useFixtures: true }).getSite();
  assert.equal(getLangPrefix('ja'), '');
  assert.equal(getLangPrefix('en'), '/en');
  assert.equal(getLangPrefix('zh-Hant'), '/zh-Hant');
  assert.equal(getLangPrefix('a/b'), '/a%2Fb');
  assert.equal(buildArticlePath('ja', '実験'), '/articles/%E5%AE%9F%E9%A8%93');
  assert.equal(buildArticlePath('en', 'entry'), '/en/articles/entry');
  assert.equal(buildCategoryPath('ja', 'journal'), '/categories/journal');
  assert.equal(buildCategoryPath('en', 'field notes'), '/en/categories/field%20notes');
  assert.equal(buildPagePath('ja', '導入'), '/%E5%B0%8E%E5%85%A5');
  assert.equal(buildPagePath('en', 'intro'), '/en/intro');
  assert.equal(buildPagePath('fr', 'guide/intro'), '/fr/guide%2Fintro');
  assert.equal(buildPagePath('ja', 'home', isFrontPage(site, 'ja', 'home')), '/');
  assert.equal(buildPagePath('en', 'home-en', isFrontPage(site, 'en', 'home-en')), '/en/');
  assert.equal(isFrontPage(site, 'ja', 'home-en'), false);
  assert.equal(isFrontPage(site, 'en', 'guide-en'), false);
});
