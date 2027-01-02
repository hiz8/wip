import type { DsComponentMeta } from "./components.ts";
import { dsPagePath } from "./paths.ts";

// scripts/post-build.ts が tsx で直接読むため、JSX と StyleX に依存させない。

export interface DsSitemapPage {
  path: string;
  lastmod?: string;
}

// dataset のページをそのまま受け取れる形にする。
interface DsSource {
  frontmatter: { updated?: string };
}

export function buildDsSitemapPages(input: {
  index: DsSource | null;
  principles: DsSource | null;
  guidelines: readonly (DsSource & { slug: string })[];
  componentDocs: ReadonlyMap<string, DsSource>;
  components: readonly DsComponentMeta[];
}): DsSitemapPage[] {
  // 固定ページと一覧ページはルートとして常に存在するため、原稿の有無によらず出力する
  return [
    toPage(dsPagePath("index", "index"), input.index?.frontmatter.updated),
    toPage(dsPagePath("principles", "principles"), input.principles?.frontmatter.updated),
    { path: "/ds/guidelines" },
    ...input.guidelines.map((page) =>
      toPage(dsPagePath("guidelines", page.slug), page.frontmatter.updated),
    ),
    { path: "/ds/tokens" },
    { path: "/ds/components" },
    ...input.components.map(({ slug }) =>
      toPage(dsPagePath("components", slug), input.componentDocs.get(slug)?.frontmatter.updated),
    ),
  ];
}

function toPage(path: string, updated: string | undefined): DsSitemapPage {
  return updated ? { path, lastmod: updated } : { path };
}
