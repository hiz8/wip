import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { z } from "zod";
import { getSiteDataset, type SitePage } from "./datasets.ts";

export type SitePageData = Omit<SitePage, "images">;

const sitePageSchema = z.object({ page: z.enum(["about", "now"]) });

// staticFunctionMiddleware の理由は loaders.ts のコメントを参照 (static-only デプロイ対応)。
export const getSitePageData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .validator((value: unknown) => sitePageSchema.parse(value))
  .handler(async ({ data }): Promise<SitePageData | null> => {
    const page = (await getSiteDataset()).sitePages[data.page];
    if (page === null) return null;
    return { html: page.html, footnotes: page.footnotes, callouts: page.callouts };
  });
