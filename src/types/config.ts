export interface SiteInfo {
  name: string;
  description: string;
  url: string;
  locale: string;
  ogImage?: string;
}

export interface AuthorInfo {
  name: string;
  bio?: string;
  socialLinks?: SocialLink[];
}

export interface SocialLink {
  label: string;
  url: string;
  icon?: string;
}

export interface NotesContentConfig {
  path: string;
  exclude: string[];
}

export interface GlossaryContentConfig {
  path: string;
}

export interface BooksContentConfig {
  path: string;
}

export interface BlogContentConfig {
  path: string;
  /** /blog/feed.xml の最大件数 */
  feedMaxItems: number;
  /** ファイル名日時の解釈タイムゾーン (例 "+09:00") */
  timezone: string;
}

export interface DesignSystemContentConfig {
  path: string;
}

export interface ContentConfig {
  vaultRoot: string;
  notes: NotesContentConfig;
  glossary: GlossaryContentConfig;
  books: BooksContentConfig;
  blog: BlogContentConfig;
  designSystem: DesignSystemContentConfig;
}

/** サイト固有ページの本文 Markdown。`content.vaultRoot` からの相対パス。 */
export interface PagesConfig {
  about?: string;
  now?: string;
}

export interface BuildConfig {
  outDir: string;
  publicDir: string;
  strict: boolean;
}

export interface FeaturesConfig {
  rss: boolean;
  sitemap: boolean;
  search: boolean;
}

export interface SiteConfig {
  site: SiteInfo;
  author: AuthorInfo;
  content: ContentConfig;
  pages?: PagesConfig;
  build: BuildConfig;
  features: FeaturesConfig;
}

export type SiteConfigInput = {
  site: SiteInfo;
  author: AuthorInfo;
  content: {
    vaultRoot?: string;
    notes?: Partial<NotesContentConfig>;
    glossary?: Partial<GlossaryContentConfig>;
    books?: Partial<BooksContentConfig>;
    blog?: Partial<BlogContentConfig>;
    designSystem?: Partial<DesignSystemContentConfig>;
  };
  pages?: PagesConfig;
  build?: Partial<BuildConfig>;
  features?: Partial<FeaturesConfig>;
};
