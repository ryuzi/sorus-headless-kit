import { createSorusClient } from '../lib/sorus-client.ts';
import { buildPageTree, isFrontPage } from '../lib/sorus-tree.ts';

export async function articlePaths(lang: string) {
  const client = createSorusClient();
  const site = await client.getSite();
  if (!site.languages.some((entry) => entry.lang === lang)) return [];
  const { items } = await client.getArticles();
  return items.filter((article) => article.lang === lang).map(({ slug }) => ({
    params: { slug },
    props: { site, slug },
  }));
}

export async function categoryPaths(lang: string) {
  const site = await createSorusClient().getSite();
  if (!site.languages.some((entry) => entry.lang === lang)) return [];
  return site.categories.filter((category) => category.lang === lang).map(({ slug }) => ({
    params: { slug },
    props: { site, slug },
  }));
}

export async function pagePaths(lang: string) {
  const client = createSorusClient();
  const site = await client.getSite();
  if (!site.languages.some((entry) => entry.lang === lang)) return [];
  const { items } = await client.getPages();
  const tree = buildPageTree(items, lang);
  return items
    .filter((page) => page.lang === lang && !isFrontPage(site, lang, page.slug))
    .map(({ slug }) => ({ params: { slug }, props: { site, slug, tree } }));
}
