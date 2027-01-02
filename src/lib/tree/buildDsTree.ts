import type { DsComponentMeta } from "@/lib/designSystem/components.ts";
import { dsPagePath } from "@/lib/designSystem/paths.ts";
import type { TreeFolderNode, TreeNode, TreeNoteNode } from "./buildTree.ts";

export const DS_TREE_SLUG = {
  overview: "overview",
  principles: "principles",
  tokens: "tokens",
} as const;

// ガイドラインとコンポーネントは同名になり得るため、区分を前置して区別する
export const dsGuidelineTreeSlug = (slug: string) => `guidelines/${slug}`;
export const dsComponentTreeSlug = (slug: string) => `components/${slug}`;

function leaf(slug: string, title: string, href: string): TreeNoteNode {
  return { kind: "note", id: `ds:${slug}`, slug, title, path: slug, href };
}

function folder(path: string, name: string, children: TreeNode[]): TreeFolderNode {
  return { kind: "folder", id: `folder:${path}`, name, path, children };
}

// 並びは区分の固定順と入力の表示順で決まるため、buildTree の名前順ソートは使わない
export function buildDsTree(input: {
  guidelines: readonly { slug: string; title: string }[];
  components: readonly DsComponentMeta[];
}): TreeNode[] {
  const guidelines = input.guidelines.map((page) =>
    leaf(dsGuidelineTreeSlug(page.slug), page.title, dsPagePath("guidelines", page.slug)),
  );
  const components = input.components.map((component) =>
    leaf(
      dsComponentTreeSlug(component.slug),
      component.name,
      dsPagePath("components", component.slug),
    ),
  );

  return [
    leaf(DS_TREE_SLUG.overview, "Overview", dsPagePath("index", "index")),
    leaf(DS_TREE_SLUG.principles, "Principles", dsPagePath("principles", "principles")),
    ...(guidelines.length === 0 ? [] : [folder("guidelines", "Guidelines", guidelines)]),
    leaf(DS_TREE_SLUG.tokens, "Tokens", "/ds/tokens"),
    folder("components", "Components", components),
  ];
}
