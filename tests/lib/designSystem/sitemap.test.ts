import { describe, expect, it } from "vitest";
import { buildDsSitemapPages } from "@/lib/designSystem/sitemap.ts";

describe("buildDsSitemapPages", () => {
  it("ds のページを順に列挙し、updated があれば lastmod を付ける", () => {
    expect(
      buildDsSitemapPages({
        index: null,
        principles: { frontmatter: { updated: "2026-01-02" } },
        guidelines: [
          { slug: "guideline-a", frontmatter: { updated: "2026-05-24" } },
          { slug: "b", frontmatter: {} },
        ],
        componentDocs: new Map([["Tooltip", { frontmatter: { updated: "2026-06-01" } }]]),
        components: [
          { slug: "Icon", name: "Icon", summary: "" },
          { slug: "Tooltip", name: "Tooltip", summary: "" },
        ],
      }),
    ).toEqual([
      { path: "/ds" },
      { path: "/ds/principles", lastmod: "2026-01-02" },
      { path: "/ds/guidelines" },
      { path: "/ds/guidelines/guideline-a", lastmod: "2026-05-24" },
      { path: "/ds/guidelines/b" },
      { path: "/ds/tokens" },
      { path: "/ds/components" },
      { path: "/ds/components/Icon" },
      { path: "/ds/components/Tooltip", lastmod: "2026-06-01" },
    ]);
  });
});
