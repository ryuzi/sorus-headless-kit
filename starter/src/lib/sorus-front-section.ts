import type { FrontSection, SEO, SiteData } from './sorus-types.ts';

/** The top description: the front page excerpt, then the site description of the language. */
export function getFrontDescription(site: SiteData, lang: string, front?: { excerpt: string }): string {
  return front?.excerpt || site.languages.find((entry) => entry.lang === lang)?.description || site.site.description;
}

/** The share image (og:image): the page's own image, then the site image of the language. */
export function getPageImage(site: SiteData, lang: string, page?: { seo: SEO }): string | undefined {
  const own = page?.seo.image;
  const fallback = site.languages.find((entry) => entry.lang === lang)?.image;
  return own?.path || own?.url || fallback?.path || fallback?.url;
}

/** Apply the optional English copy while preserving all other section fields. */
export function localizeFrontSection(section: FrontSection, lang: string): FrontSection {
  const english = lang === 'en';
  const { title_en, link_url_en, link_label_en, secondary_url_en, secondary_label_en } = section;
  const localized = english ? {
    ...section,
    ...(title_en ? { title: title_en } : {}),
    ...(link_url_en ? { link_url: link_url_en } : {}),
    ...(link_label_en ? { link_label: link_label_en } : {}),
    ...(secondary_url_en ? { secondary_url: secondary_url_en } : {}),
    ...(secondary_label_en ? { secondary_label: secondary_label_en } : {}),
  } : section;
  return {
    ...localized,
    ...(localized.link_url && !localized.link_label
      ? { link_label: localized.type === 'gallery' ? (english ? 'View all' : 'すべて見る') : (english ? 'Learn more' : '詳しく見る') }
      : {}),
    ...(localized.secondary_url && !localized.secondary_label
      ? { secondary_label: english ? 'View details' : '詳細を見る' }
      : {}),
  };
}
