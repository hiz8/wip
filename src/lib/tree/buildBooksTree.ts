import type { RenderedBook } from "@/types/content.ts";
import type { TreeNode, TreeNoteNode } from "./buildTree.ts";

// 一覧 (pubYear 降順) と違い、ツリーには発行年が出ないため書名順に並べる。
export function buildBooksTree(items: readonly RenderedBook[]): TreeNode[] {
  const sorted = items.toSorted((a, b) => a.title.localeCompare(b.title, "ja"));
  return sorted.map((item): TreeNoteNode => ({
    kind: "note",
    id: `books:${item.slug}`,
    slug: item.slug,
    title: item.title || item.slug,
    path: `books/${item.slug}`,
  }));
}
