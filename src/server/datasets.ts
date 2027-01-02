import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type {
  BaseFrontmatter,
  ContentItem,
  DsFrontmatter,
  DsKind,
  ImageRef,
  RenderedBlogArticle,
  RenderedBook,
  RenderedGlossaryTerm,
  RenderedItem,
  RenderedNote,
} from "@/types/content.ts";
import type { PagesConfig } from "@/types/config.ts";
import type { SiteConfigParsed } from "@/lib/config/schema.ts";
import { resolveConfig } from "@/lib/config/index.ts";
import { collectBlog, collectBooks, collectGlossary, collectNotes } from "@/lib/content/index.ts";
import { parseMarkdownFile } from "@/lib/content/parse.ts";
import { validateSitePageFrontmatter } from "@/lib/content/validate.ts";
import { collectDesignSystem } from "@/lib/designSystem/collect.ts";
import {
  pickBooksTitle,
  pickDsTitle,
  pickGlossaryTitle,
  pickNotesTitle,
  renderBlog,
  renderContentDrafts,
} from "@/lib/markdown/pipeline.ts";
import { buildContentIndex, type ContentIndex } from "@/lib/linkgraph/resolve.ts";
import { attachBacklinks, buildBacklinks, type RenderedItemDraft } from "@/lib/linkgraph/graph.ts";
import { compareByUpdatedDesc } from "@/lib/content/sort.ts";
import {
  buildImageMapping,
  buildResolvedToPublicMap,
  bookCoverToImageRef,
  isExternalImagePath,
  rewriteItemHtml,
  type ImageMappingEntry,
} from "@/lib/images/index.ts";
// バンドラが config を SSR バンドルに埋め込むよう、static import する。
import siteConfigInput from "../../site.config.ts";
import {
  FURIGANA_GROUP_ORDER,
  groupByFurigana,
  type FuriganaGroup,
} from "@/lib/glossary/groupByFurigana.ts";

/** サイト固有ページ (`/about`、`/now`) の本文。 */
export type SitePage = Pick<RenderedItem, "html" | "footnotes" | "callouts" | "images">;

export type RenderedDsPage = RenderedItemDraft<DsFrontmatter> & { dsKind: DsKind };

export interface DesignSystemDataset {
  index: RenderedDsPage | null;
  principles: RenderedDsPage | null;
  // order 昇順 (未指定は後ろ)、同順は title 順
  guidelines: RenderedDsPage[];
  componentDocs: Map<string, RenderedDsPage>;
}

export interface SiteDataset {
  notes: RenderedNote[];
  glossary: RenderedGlossaryTerm[];
  books: RenderedBook[];
  // 作成日時降順 (= slug 文字列降順)。Blog はリンクグラフに参加しない
  // (index / backlinks の対象外) ため bySlug は持たない。
  blog: RenderedBlogArticle[];
  bySlug: {
    notes: Map<string, RenderedNote>;
    glossary: Map<string, RenderedGlossaryTerm>;
    books: Map<string, RenderedBook>;
  };
  imageMapping: readonly ImageMappingEntry[];
  coverBySlug: ReadonlyMap<string, string>;
  // Notes 収集の対象外である `_site/` から直接読み込む。ファイル不在・非公開なら null。
  sitePages: Record<keyof PagesConfig, SitePage | null>;
  designSystem: DesignSystemDataset;
}

let cached: Promise<SiteDataset> | null = null;
let configOverride: SiteConfigParsed | null = null;

async function build(): Promise<SiteDataset> {
  const config = configOverride ?? resolveConfig(siteConfigInput);

  const [notesItems, glossaryItems, booksItems, blogItems, dsItems] = await Promise.all([
    collectNotes(config),
    collectGlossary(config),
    collectBooks(config),
    collectBlog(config),
    collectDesignSystem(config),
  ]);

  // Blog はリンクの受け手にならない (docs/blog-spec.md「リンクグラフへの参加」) ため、
  // index にも backlinks 結合にも含めない。
  const allItems = [...notesItems, ...glossaryItems, ...booksItems];
  const index = buildContentIndex(allItems);

  // `_site` の本文も同じ index でレンダリングし、wiki-link / embed をフル解決する。
  const [about, now] = await Promise.all([
    renderSitePage(config, index, config.pages?.about),
    renderSitePage(config, index, config.pages?.now),
  ]);

  const notesDrafts = await renderContentDrafts({
    items: notesItems,
    config,
    index,
    pickTitle: pickNotesTitle,
  });
  const glossaryDrafts = await renderContentDrafts({
    items: glossaryItems,
    config,
    index,
    pickTitle: pickGlossaryTitle,
  });
  const booksDrafts = await renderContentDrafts({
    items: booksItems,
    config,
    index,
    pickTitle: pickBooksTitle,
  });
  // renderBlog は index を Notes/Glossary/Books へのリンク解決にのみ使い、Blog 自身は
  // 登録しない。backlinks も配線しない (incomingLinks は常に空) ので allDrafts には含めない。
  const blogArticles = await renderBlog(blogItems, config, index);

  // ds は他コンテンツへリンクできるが、リンクの受け手は ds 同士に限る (docs/ds-spec.md
  // 「Markdown 拡張記法とリンク解決」)。共用の index に
  // 足すと Notes 本文から ds が解決され、同名の Note へのリンクが曖昧エラーになる。
  // レンダリングも ds だけで呼ぶ (items に混ぜた種別は Embed の本文が展開される)。
  // backlinks にも参加させない。
  const dsDrafts = await renderContentDrafts<DsFrontmatter>({
    items: dsItems,
    config,
    index: buildContentIndex([...allItems, ...dsItems]),
    pickTitle: pickDsTitle,
  });
  const dsPages = dsDrafts.filter((draft) => isDsPage(draft));

  const allDrafts = [...notesDrafts, ...glossaryDrafts, ...booksDrafts];
  const backlinks = buildBacklinks(allDrafts);

  const notes = sortNotes(attachBacklinks(notesDrafts, backlinks));
  const glossary = sortGlossary(attachBacklinks(glossaryDrafts, backlinks));
  const books = sortBooks(attachBacklinks(booksDrafts, backlinks));
  const blog = sortBlog(blogArticles);

  const { imageMapping, coverBySlug } = computeImageArtifacts(
    notes,
    glossary,
    books,
    blog,
    dsPages,
    [about, now].filter((page) => page !== null),
    config.content.vaultRoot,
  );

  // コンテンツ内の <img src> を rawPath から publicPath へ書き換える。これは src
  // 書き換えの単一の情報源であり、dev (dev images middleware 経由) でも prod
  // (プリレンダー出力) でも同じ HTML が配信される。書影の URL は coverBySlug
  // 経由で既に publicPath を使うため、ここでは扱わない。
  const resolvedToPublic = buildResolvedToPublicMap(imageMapping);
  const rewriteHtml = <T extends { html: string; images: ImageRef[] }>(item: T): T => ({
    ...item,
    html: rewriteItemHtml(item.html, item.images, resolvedToPublic),
  });
  const notesRewritten = notes.map((item) => rewriteHtml(item));
  const glossaryRewritten = glossary.map((item) => rewriteHtml(item));
  const booksRewritten = books.map((item) => rewriteHtml(item));
  const blogRewritten = blog.map((item) => rewriteHtml(item));
  const dsRewritten = dsPages.map((page) => rewriteHtml(page));

  return {
    notes: notesRewritten,
    glossary: glossaryRewritten,
    books: booksRewritten,
    blog: blogRewritten,
    bySlug: {
      notes: indexBySlug(notesRewritten),
      glossary: indexBySlug(glossaryRewritten),
      books: indexBySlug(booksRewritten),
    },
    imageMapping,
    coverBySlug,
    sitePages: {
      about: about && rewriteHtml(about),
      now: now && rewriteHtml(now),
    },
    designSystem: groupDsPages(dsRewritten),
  };
}

// `index` は collection 全体から構築済みのものを渡すことで、本文中の wiki-link /
// embed が公開コンテンツへ解決される。
async function renderSitePage(
  config: SiteConfigParsed,
  index: ContentIndex,
  relPath: string | undefined,
): Promise<SitePage | null> {
  if (relPath === undefined || relPath === "") return null;
  const absolutePath = resolve(config.content.vaultRoot, relPath);
  if (!existsSync(absolutePath)) return null;
  const parsed = await parseMarkdownFile(absolutePath, config.content.vaultRoot);
  const frontmatter = validateSitePageFrontmatter(parsed.rawFrontmatter, parsed.filePath);
  if (frontmatter.status !== "published") return null;
  const item: ContentItem<BaseFrontmatter> = {
    type: "notes",
    slug: relPath,
    filePath: parsed.filePath,
    absolutePath: parsed.absolutePath,
    frontmatter,
    body: parsed.body,
  };
  const [draft] = await renderContentDrafts<BaseFrontmatter>({
    items: [item],
    config,
    index,
    pickTitle: () => "",
  });
  if (draft === undefined) return null;
  const { html, footnotes, callouts, images } = draft;
  return { html, footnotes, callouts, images };
}

function computeImageArtifacts(
  notes: readonly RenderedNote[],
  glossary: readonly RenderedGlossaryTerm[],
  books: readonly RenderedBook[],
  blog: readonly RenderedBlogArticle[],
  dsPages: readonly RenderedDsPage[],
  sitePages: readonly SitePage[],
  vaultRoot: string,
): { imageMapping: readonly ImageMappingEntry[]; coverBySlug: ReadonlyMap<string, string> } {
  const refs: ImageRef[] = [];
  for (const item of notes) refs.push(...item.images);
  for (const item of glossary) refs.push(...item.images);
  for (const item of books) refs.push(...item.images);
  for (const item of blog) refs.push(...item.images);
  for (const page of dsPages) refs.push(...page.images);
  for (const page of sitePages) refs.push(...page.images);

  const bookCoverRefs: Array<{ slug: string; ref: ImageRef }> = [];
  for (const book of books) {
    const cover = book.frontmatter.cover;
    if (cover === undefined) continue;
    const ref = bookCoverToImageRef({
      cover,
      bookAbsolutePath: book.absolutePath,
      vaultRoot,
    });
    if (ref === null) continue;
    refs.push(ref);
    bookCoverRefs.push({ slug: book.slug, ref });
  }

  const { entries } = buildImageMapping(refs);
  const resolvedToPublic = buildResolvedToPublicMap(entries);

  const coverBySlug = new Map<string, string>();
  for (const { slug, ref } of bookCoverRefs) {
    const url = isExternalImagePath(ref.rawPath)
      ? ref.rawPath
      : (resolvedToPublic.get(ref.resolvedAbsolutePath) ?? null);
    if (url !== null) coverBySlug.set(slug, url);
  }

  return { imageMapping: entries, coverBySlug };
}

// renderContentDrafts の返り値型は dsKind を必須にできないため、ここで絞り込む。
function isDsPage(draft: RenderedItemDraft<DsFrontmatter>): draft is RenderedDsPage {
  return draft.dsKind !== undefined;
}

function groupDsPages(pages: readonly RenderedDsPage[]): DesignSystemDataset {
  return {
    index: pages.find((page) => page.dsKind === "index") ?? null,
    principles: pages.find((page) => page.dsKind === "principles") ?? null,
    guidelines: pages.filter((page) => page.dsKind === "guidelines").toSorted(compareDsOrder),
    componentDocs: indexBySlug(pages.filter((page) => page.dsKind === "components")),
  };
}

function compareDsOrder(a: RenderedDsPage, b: RenderedDsPage): number {
  const ao = a.frontmatter.order;
  const bo = b.frontmatter.order;
  if (ao === bo) return a.title.localeCompare(b.title, "ja");
  if (ao === undefined) return 1;
  if (bo === undefined) return -1;
  return ao - bo;
}

function indexBySlug<T extends { slug: string }>(items: readonly T[]): Map<string, T> {
  const map = new Map<string, T>();
  for (const item of items) map.set(item.slug, item);
  return map;
}

const compareNoteUpdatedDesc = compareByUpdatedDesc<RenderedNote>(
  (n) => n.frontmatter.updated,
  (n) => n.slug,
);

function sortNotes(notes: readonly RenderedNote[]): RenderedNote[] {
  return notes.toSorted(compareNoteUpdatedDesc);
}

function sortGlossary(items: readonly RenderedGlossaryTerm[]): RenderedGlossaryTerm[] {
  return items.toSorted((a, b) => {
    const af = a.frontmatter.furigana ?? "";
    const bf = b.frontmatter.furigana ?? "";
    if (af === bf) return a.title.localeCompare(b.title, "ja");
    if (af === "") return 1;
    if (bf === "") return -1;
    return af.localeCompare(bf, "ja");
  });
}

function sortBooks(items: readonly RenderedBook[]): RenderedBook[] {
  return items.toSorted((a, b) => {
    const ay = a.frontmatter.pubYear;
    const by = b.frontmatter.pubYear;
    if (ay === by) return a.title.localeCompare(b.title, "ja");
    if (ay === undefined) return 1;
    if (by === undefined) return -1;
    return by - ay;
  });
}

// slug (= `YYYY-MM-DD HHmm`) は固定幅の日時フォーマットのため、文字列降順が
// そのまま作成日時降順になる (docs/blog-spec.md)。
function sortBlog(items: readonly RenderedBlogArticle[]): RenderedBlogArticle[] {
  return items.toSorted((a, b) => (a.slug < b.slug ? 1 : a.slug > b.slug ? -1 : 0));
}

export function getSiteDataset(): Promise<SiteDataset> {
  if (cached === null) {
    const p = build();
    cached = p;
    p.catch(() => {
      if (cached === p) cached = null;
    });
  }
  return cached;
}

// `getSiteDataset` と同じ config ソース (テストの override を含む) を返す。config
// 由来の値 (author.socialLinks など) を dataset 外で参照したい呼び出し元のための
// アクセサ。resolveConfig は冪等なので再評価コストは無視できる。
export function getResolvedConfig(): SiteConfigParsed {
  return configOverride ?? resolveConfig(siteConfigInput);
}

export function __resetSiteDatasetForTests(): void {
  cached = null;
  configOverride = null;
}

export function __setSiteDatasetConfigForTests(config: SiteConfigParsed): void {
  configOverride = config;
  cached = null;
}

export interface GlossaryGroupSection {
  name: FuriganaGroup;
  items: RenderedGlossaryTerm[];
}

export function groupGlossaryByFurigana(
  items: readonly RenderedGlossaryTerm[],
): GlossaryGroupSection[] {
  const buckets = new Map<FuriganaGroup, RenderedGlossaryTerm[]>();
  for (const item of items) {
    const group = groupByFurigana(item.frontmatter.furigana);
    const bucket = buckets.get(group);
    if (bucket) bucket.push(item);
    else buckets.set(group, [item]);
  }
  const out: GlossaryGroupSection[] = [];
  for (const name of FURIGANA_GROUP_ORDER) {
    const bucket = buckets.get(name);
    if (bucket && bucket.length > 0) out.push({ name, items: bucket });
  }
  return out;
}
