import { afterEach, describe, expect, it } from "vitest";
import { resolve } from "node:path";
import { resolveConfig } from "@/lib/config/index.ts";
import type { PagesConfig } from "@/types/config.ts";
import siteConfigInput from "../../site.config.ts";
import {
  __resetSiteDatasetForTests,
  __setSiteDatasetConfigForTests,
  getSiteDataset,
} from "@/server/datasets.ts";

const vaultRoot = resolve(__dirname, "../fixtures/vault");

function loadSitePages(pages?: PagesConfig) {
  const input = { ...siteConfigInput, content: { ...siteConfigInput.content, vaultRoot } };
  __setSiteDatasetConfigForTests(
    resolveConfig(pages === undefined ? input : { ...input, pages }, { loadEnv: false }),
  );
  return getSiteDataset();
}

describe("sitePages (/about、/now の本文)", () => {
  afterEach(() => {
    __resetSiteDatasetForTests();
  });

  it("`_site/` の本文を HTML 化し、wiki-link・脚注・callout を Notes と同様に扱う", async () => {
    const { sitePages } = await loadSitePages();

    expect(sitePages.about?.html).toContain('href="/notes/note-a"');
    expect(sitePages.about?.footnotes).toHaveLength(1);
    expect(sitePages.about?.callouts).toHaveLength(1);
    expect(sitePages.now?.html).toContain("今取り組んでいること。");
  });

  it("本文の画像をコピー対象に含め、src を公開パスへ書き換える", async () => {
    const { sitePages, imageMapping } = await loadSitePages({ about: "_site/about.md" });

    const entry = imageMapping.find((e) => e.resolvedAbsolutePath.endsWith("sample-cover.png"));
    expect(entry).toBeDefined();
    expect(sitePages.about?.html).toContain(`src="${entry!.publicPath}"`);
  });

  it("ファイル不在・draft: true の本文は null にする", async () => {
    const { sitePages } = await loadSitePages({
      about: "_site/missing.md",
      now: "_site/draft.md",
    });

    expect(sitePages.about).toBeNull();
    expect(sitePages.now).toBeNull();
  });
});
