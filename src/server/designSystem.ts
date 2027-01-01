import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { z } from "zod";
import { DS_COMPONENTS } from "@/lib/designSystem/components.ts";
import { buildDsTree } from "@/lib/tree/buildDsTree.ts";
import type { TreeNode } from "@/lib/tree/buildTree.ts";
import type { CalloutEntry, FootnoteEntry, TocEntry } from "@/types/content.ts";
import { getSiteDataset, type RenderedDsPage, type SiteDataset } from "./datasets.ts";

export interface DsPageDto {
  slug: string;
  title: string;
  summary: string | null;
  html: string;
  toc: TocEntry[];
  footnotes: FootnoteEntry[];
  callouts: CalloutEntry[];
}

// loader の戻り値はページ HTML に埋め込まれるため、表示に使うフィールドだけを返す。
export function projectDsPage(page: RenderedDsPage | null | undefined): DsPageDto | null {
  if (!page) return null;
  return {
    slug: page.slug,
    title: page.title,
    summary: page.frontmatter.summary ?? null,
    html: page.html,
    toc: page.toc,
    footnotes: page.footnotes,
    callouts: page.callouts,
  };
}

export function projectDsTree({
  guidelines,
}: Pick<SiteDataset["designSystem"], "guidelines">): TreeNode[] {
  return buildDsTree({ guidelines, components: DS_COMPONENTS });
}

const staticPageSchema = z.object({ page: z.enum(["index", "principles"]) });
const slugSchema = z.object({ slug: z.string().min(1) });

// staticFunctionMiddleware の理由は loaders.ts のコメントを参照 (static-only デプロイ対応)。
export const getDsStaticPageData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .validator((value: unknown) => staticPageSchema.parse(value))
  .handler(async ({ data }): Promise<DsPageDto | null> =>
    projectDsPage((await getSiteDataset()).designSystem[data.page]),
  );

export const getDsGuidelineData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .validator((value: unknown) => slugSchema.parse(value))
  .handler(async ({ data }): Promise<DsPageDto | null> => {
    const { guidelines } = (await getSiteDataset()).designSystem;
    return projectDsPage(guidelines.find((page) => page.slug === data.slug));
  });

export const getDsComponentDocData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .validator((value: unknown) => slugSchema.parse(value))
  .handler(async ({ data }): Promise<DsPageDto | null> =>
    projectDsPage((await getSiteDataset()).designSystem.componentDocs.get(data.slug)),
  );

export const getDsGuidelineListData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async (): Promise<Pick<DsPageDto, "slug" | "title" | "summary">[]> => {
    const { guidelines } = (await getSiteDataset()).designSystem;
    return guidelines.map((page) => ({
      slug: page.slug,
      title: page.title,
      summary: page.frontmatter.summary ?? null,
    }));
  });

export const getDsTreeData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async (): Promise<TreeNode[]> => projectDsTree((await getSiteDataset()).designSystem));
