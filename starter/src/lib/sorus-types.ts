// Wire types for the SORUS Headless CMS schema 1.
export type Link = {
  path?: string;
  url?: string;
};

export type FeaturedImage = {
  src: string;
  srcset?: string;
  sizes?: string;
  width?: number;
  height?: number;
  alt: string;
};

export type MenuItem = Link & {
  lang?: string;
  label: string;
  children?: MenuItem[];
};

export type FrontSection = {
  type: 'hero' | 'cards' | 'gallery' | 'article_list';
  pages?: string[];
  tag?: string;
  limit?: number;
  title?: string;
  title_en?: string;
  layout?: string;
  link_url?: string;
  link_label?: string;
  link_url_en?: string;
  link_label_en?: string;
  secondary_url?: string;
  secondary_label?: string;
  secondary_url_en?: string;
  secondary_label_en?: string;
  article_tag?: string;
};

type CategoryRef = Link & {
  name: string;
  slug: string;
};

export type SiteData = {
  schema: 1;
  site: {
    name: string;
    description: string;
    base_url?: string;
    copyright?: string;
    image: Link;
  };
  languages: (Link & { lang: string; name: string; description?: string; image: Link })[];
  menu: MenuItem[];
  footer_menu: MenuItem[];
  front: {
    pages: { lang: string; slug: string }[];
    sections: FrontSection[];
  };
  categories: (CategoryRef & { lang: string; description?: string })[];
  updated_at?: string;
};

export type List<T> = { schema: 1; items: T[] };

export type ContentItem = Link & {
  slug: string;
  lang: string;
  title: string;
  excerpt: string;
  image?: FeaturedImage;
  published_at: string;
  updated_at: string;
};

export type ArticleItem = ContentItem & {
  category?: CategoryRef;
};

export type PageItem = ContentItem & {
  parent_slug?: string;
  sort_order: number;
};

export type Heading = { level: number; text: string; id: string };

export type Needs = { math: boolean; mermaid: boolean };

export type Attachment = Link & {
  filename: string;
  mime_type: string;
  size: number;
};

export type Translation = Link & { lang: string; slug: string; title: string };

export type SEO = { description: string; image: Link };

export type Body = {
  html: string;
  headings: Heading[];
  needs: Needs;
  attachments: Attachment[];
  translations: Translation[];
  seo: SEO;
};

export type Author = { name: string };

export type Scholarly = {
  doi?: string;
  doi_url?: string;
  journal_name?: string;
  conference_name?: string;
  co_authors?: string[];
};

export type Article = { schema: 1 } & ArticleItem & Body & {
  author?: Author;
  scholarly?: Scholarly;
};

export type Page = { schema: 1 } & PageItem & Body;

export type PreviewDocument = Article | Page;

export function assertSchema1(data: unknown, label: string): void {
  if (typeof data !== 'object' || data === null || !('schema' in data) || data.schema !== 1) {
    throw new Error(`${label} must have schema: 1.`);
  }
}

export function isArticle(doc: PreviewDocument): doc is Article {
  // sort_order is required on Page, including when its value is zero.
  return !('sort_order' in doc);
}
