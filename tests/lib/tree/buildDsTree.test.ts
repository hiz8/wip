import { describe, expect, it } from "vitest";
import { findFolderAncestors, type TreeFolderNode, type TreeNode } from "@/lib/tree/buildTree.ts";
import { buildDsTree } from "@/lib/tree/buildDsTree.ts";

const input = {
  guidelines: [
    { slug: "日本語 ガイドライン", title: "日本語 ガイドライン" },
    { slug: "guideline-a", title: "ガイドライン A" },
  ],
  components: [{ slug: "Icon", name: "Icon", summary: "" }],
};

function collectIds(nodes: readonly TreeNode[]): string[] {
  return nodes.flatMap((n) => (n.kind === "folder" ? [n.id, ...collectIds(n.children)] : [n.id]));
}

describe("buildDsTree", () => {
  it("Overview / Principles / Guidelines / Tokens / Components の順に並べる", () => {
    const tree = buildDsTree(input);
    expect(
      tree.map((n) => (n.kind === "folder" ? `folder:${n.name}` : `${n.title}→${n.href}`)),
    ).toEqual([
      "Overview→/ds",
      "Principles→/ds/principles",
      "folder:Guidelines",
      "Tokens→/ds/tokens",
      "folder:Components",
    ]);
    expect((tree[2] as TreeFolderNode).children).toMatchObject([
      {
        kind: "note",
        slug: "guidelines/日本語 ガイドライン",
        href: "/ds/guidelines/日本語 ガイドライン",
      },
      {
        kind: "note",
        slug: "guidelines/guideline-a",
        title: "ガイドライン A",
        href: "/ds/guidelines/guideline-a",
      },
    ]);
    expect((tree[4] as TreeFolderNode).children).toMatchObject([
      { slug: "components/Icon", title: "Icon", href: "/ds/components/Icon" },
    ]);
  });

  it("ガイドラインが 0 件なら Guidelines フォルダを出さない", () => {
    const tree = buildDsTree({ guidelines: [], components: [] });
    expect(tree.some((n) => n.kind === "folder" && n.name === "Guidelines")).toBe(false);
  });

  it("node の id は一意", () => {
    // 固定ページやコンポーネントと同名のガイドラインがあっても衝突しないこと
    const ids = collectIds(
      buildDsTree({
        guidelines: [
          { slug: "Icon", title: "Icon" },
          { slug: "tokens", title: "tokens" },
        ],
        components: input.components,
      }),
    );
    expect(ids).toHaveLength(8);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("findFolderAncestors で現在地の親フォルダを引ける", () => {
    const tree = buildDsTree(input);
    expect(findFolderAncestors(tree, "guidelines/guideline-a")).toEqual(["folder:guidelines"]);
    expect(findFolderAncestors(tree, "components/Icon")).toEqual(["folder:components"]);
  });
});
