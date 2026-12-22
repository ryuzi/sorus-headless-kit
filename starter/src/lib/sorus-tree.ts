import type { ArticleItem, PageItem, SiteData } from './sorus-types.ts';

export function filterArticlesByTag(articles: ArticleItem[], tag?: string): ArticleItem[] {
  const wanted = tag?.trim();
  if (!wanted) return articles;
  return articles.filter((article) => article.category?.name === wanted || article.category?.slug === wanted);
}

export type PageTreeNode = {
  page: PageItem;
  children: PageTreeNode[];
  ancestors: PageItem[];
};

export function buildPageTree(pages: PageItem[], lang: string): PageTreeNode[] {
  const nodes = new Map<string, PageTreeNode>();
  for (const page of pages) {
    if (page.lang !== lang || nodes.has(page.slug)) continue;
    nodes.set(page.slug, { page, children: [], ancestors: [] });
  }

  const parents = new Map<PageTreeNode, PageTreeNode>();
  for (const node of nodes.values()) {
    const parent = nodes.get(node.page.parent_slug ?? '');
    if (parent && parent !== node) parents.set(node, parent);
  }

  // Remove one parent edge from each cycle so every page has a route.
  const checked = new Set<PageTreeNode>();
  for (const node of nodes.values()) {
    const chain = new Set<PageTreeNode>();
    let current: PageTreeNode | undefined = node;
    while (current && !checked.has(current)) {
      if (chain.has(current)) {
        parents.delete(current);
        break;
      }
      chain.add(current);
      current = parents.get(current);
    }
    for (const entry of chain) checked.add(entry);
  }

  const ordered = [...nodes.values()].sort((a, b) => {
    if (a.page.sort_order !== b.page.sort_order) return a.page.sort_order - b.page.sort_order;
    if (a.page.title === b.page.title) return 0;
    return a.page.title < b.page.title ? -1 : 1;
  });
  const roots: PageTreeNode[] = [];
  for (const node of ordered) {
    const parent = parents.get(node);
    if (parent) parent.children.push(node);
    else roots.push(node);
  }

  for (const node of flattenPageTree(roots)) {
    const parent = parents.get(node);
    if (!parent) continue;
    node.ancestors = [...parent.ancestors, parent.page];
  }
  return roots;
}

export function flattenPageTree(nodes: PageTreeNode[]): PageTreeNode[] {
  const flattened: PageTreeNode[] = [];
  const pending = [...nodes].reverse();
  while (pending.length > 0) {
    const node = pending.pop()!;
    flattened.push(node);
    for (let i = node.children.length - 1; i >= 0; i--) {
      pending.push(node.children[i]);
    }
  }
  return flattened;
}

export function findPageNodeBySlug(nodes: PageTreeNode[], slug: string): PageTreeNode | undefined {
  return flattenPageTree(nodes).find((node) => node.page.slug === slug);
}

export function getLangPrefix(lang: string): string {
  return lang === 'ja' ? '' : `/${encodeURIComponent(lang)}`;
}

export function buildArticlePath(lang: string, slug: string): string {
  return `${getLangPrefix(lang)}/articles/${encodeURIComponent(slug)}`;
}

export function buildCategoryPath(lang: string, slug: string): string {
  return `${getLangPrefix(lang)}/categories/${encodeURIComponent(slug)}`;
}

export function buildPagePath(lang: string, slug: string, isFront = false): string {
  const prefix = getLangPrefix(lang);
  if (isFront) return `${prefix}/`;
  return `${prefix}/${encodeURIComponent(slug)}`;
}

export function isFrontPage(site: SiteData, lang: string, slug: string): boolean {
  return site.front.pages.some((page) => page.lang === lang && page.slug === slug);
}
