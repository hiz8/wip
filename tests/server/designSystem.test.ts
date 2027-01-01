import { afterEach, describe, expect, it } from "vitest";
import { resolve } from "node:path";
import { resolveConfig } from "@/lib/config/index.ts";
import siteConfigInput from "../../site.config.ts";
import {
  __resetSiteDatasetForTests,
  __setSiteDatasetConfigForTests,
  getSiteDataset,
} from "@/server/datasets.ts";
import { projectDsPage, projectDsTree } from "@/server/designSystem.ts";
import { DS_COMPONENTS } from "@/lib/designSystem/components.ts";

const fixtureVault = resolve(__dirname, "../fixtures/vault");

function loadDataset(content: Partial<(typeof siteConfigInput)["content"]> = {}) {
  const input = {
    ...siteConfigInput,
    content: { ...siteConfigInput.content, vaultRoot: fixtureVault, ...content },
  };
  __setSiteDatasetConfigForTests(resolveConfig(input, { loadEnv: false }));
  return getSiteDataset();
}

// 共用の fixtures Vault は、Notes から ds へのリンクと種別をまたぐ Embed を持たない
const loadIsolationVault = () =>
  loadDataset({ vaultRoot: resolve(__dirname, "../fixtures/vault-ds-isolation") });

describe("designSystem (/ds の dataset)", () => {
  afterEach(() => {
    __resetSiteDatasetForTests();
  });

  it("ds ページをレンダリングし、種類ごとに仕分ける", async () => {
    const { designSystem: ds } = await loadDataset();

    expect(ds.index?.html).toContain("このサイトのデザインシステム。");
    expect(ds.index?.title).toBe("Design System");
    expect(ds.principles?.title).toBe("デザイン原則");
    expect(ds.guidelines.map((g) => g.slug)).toEqual(["日本語 ガイドライン", "guideline-a"]);
    expect([...ds.componentDocs.keys()]).toEqual(["Tooltip"]);
  });

  it("ガイドラインの本文を Notes と同様に処理する", async () => {
    const { designSystem: ds } = await loadDataset();
    const a = ds.guidelines.find((g) => g.slug === "guideline-a")!;

    expect(a.html).toContain('href="/notes/note-a"');
    expect(a.html).toContain('href="/ds/components/Tooltip"');
    expect(a.html).not.toContain('ds-draft"');
    expect(a.html).toContain("日本語ファイル名の本文。");
    expect(a.toc.map((t) => t.text)).toEqual(["節 1", "小節"]);
    expect(a.footnotes).toHaveLength(1);
  });

  it("ds ページは Notes のバックリンクに現れない", async () => {
    const noteA = (await loadDataset()).bySlug.notes.get("note-a")!;

    expect(noteA.incomingLinks.some((l) => l.type === "ds")).toBe(false);
  });

  it("DesignSystem フォルダがなくてもビルドでき、全項目が空になる", async () => {
    const { designSystem: ds } = await loadDataset({ designSystem: { path: "NoSuchFolder" } });

    expect(ds).toEqual({ index: null, principles: null, guidelines: [], componentDocs: new Map() });
  });

  it("projectDsPage: ページがなければ null、summary がなければ summary は null", async () => {
    const { designSystem: ds } = await loadDataset();

    expect(projectDsPage(null)).toBeNull();
    expect(projectDsPage(ds.guidelines.find((g) => g.slug === "missing"))).toBeNull();
    expect(projectDsPage(ds.principles)?.summary).toBe("原則の要約");
    expect(projectDsPage(ds.guidelines.find((g) => g.slug === "guideline-a"))?.summary).toBeNull();
  });

  it("projectDsTree: 下書きを除いたガイドラインと全コンポーネントを Tree に並べる", async () => {
    const { designSystem: ds } = await loadDataset();

    const outline = projectDsTree(ds).map((n) =>
      n.kind === "folder"
        ? [n.name, n.children.map((c) => (c.kind === "note" ? c.title : c.name))]
        : n.title,
    );
    expect(outline).toEqual([
      "Overview",
      "Principles",
      ["Guidelines", ["日本語 ガイドライン", "ガイドライン A"]],
      "Tokens",
      ["Components", DS_COMPONENTS.map((c) => c.name)],
    ]);
  });

  it("日本語と空白を含む slug でガイドラインを引ける", async () => {
    const { designSystem: ds } = await loadDataset();

    expect(projectDsPage(ds.guidelines.find((g) => g.slug === "日本語 ガイドライン"))?.title).toBe(
      "日本語 ガイドライン",
    );
  });
});

describe("designSystem と他コンテンツの分離", () => {
  afterEach(() => {
    __resetSiteDatasetForTests();
  });

  it("Notes の本文からのリンクは ds ページへ解決されない", async () => {
    const { bySlug } = await loadIsolationVault();
    const note = bySlug.notes.get("plain")!;

    expect(note.html).toContain("only-ds");
    expect(note.html).not.toContain('href="/ds/');
  });

  it("ds ページでは他コンテンツの Embed 本文を展開しない", async () => {
    const { designSystem: ds } = await loadIsolationVault();

    expect(ds.guidelines[0]?.html).toBeDefined();
    expect(ds.guidelines[0]?.html).not.toContain("Note の本文。");
  });

  it("ds ページの画像をコピー対象に含め、src を公開パスへ書き換える", async () => {
    const { designSystem: ds, imageMapping } = await loadIsolationVault();

    const entry = imageMapping.find((e) => e.resolvedAbsolutePath.endsWith("figure.png"));
    expect(entry).toBeDefined();
    expect(ds.guidelines[0]?.html).toContain(`src="${entry!.publicPath}"`);
  });
});
