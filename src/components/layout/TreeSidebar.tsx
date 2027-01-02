import * as stylex from "@stylexjs/stylex";
import { useCallback, useMemo, useState } from "react";
import { type Key } from "react-aria-components";
import type { TreeNode } from "@/lib/tree/buildTree.ts";
import { findFolderAncestors } from "@/lib/tree/buildTree.ts";
import { collectFolderIds, filterTree } from "@/lib/tree/filterTree.ts";
import { ContentTree } from "@/components/tree/ContentTree.tsx";
import { TreeSearch } from "@/components/tree/TreeSearch.tsx";
import { space } from "@/styles/tokens.stylex.ts";
import type { ContentType } from "@/types/content.ts";

interface TreeSidebarProps {
  tree: readonly TreeNode[];
  activeSlug: string | null;
  treeKind: ContentType;
  // 初期状態だけを決める。以後の開閉はユーザーの操作に従う。
  defaultExpandAll?: boolean;
}

interface TreeKindCopy {
  ariaLabel: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  emptyMessage: string;
}

const COPY: Record<ContentType, TreeKindCopy> = {
  notes: {
    ariaLabel: "Notes",
    searchPlaceholder: "Filter notes…",
    searchAriaLabel: "Filter notes",
    emptyMessage: "No notes match.",
  },
  glossary: {
    ariaLabel: "Glossary",
    searchPlaceholder: "Filter terms…",
    searchAriaLabel: "Filter glossary terms",
    emptyMessage: "No terms match.",
  },
  books: {
    ariaLabel: "Books",
    searchPlaceholder: "Filter books…",
    searchAriaLabel: "Filter books",
    emptyMessage: "No books match.",
  },
  // Blog は Task 10 で専用のタグツリーサイドバーに置き換わるため、この文言が表示されることはない。
  blog: {
    ariaLabel: "Blog tags",
    searchPlaceholder: "Filter tags",
    searchAriaLabel: "Filter tags",
    emptyMessage: "No tags",
  },
  ds: {
    ariaLabel: "Design System",
    searchPlaceholder: "Filter…",
    searchAriaLabel: "Filter design system",
    emptyMessage: "No pages match.",
  },
};

const styles = stylex.create({
  root: {
    display: "flex",
    flexDirection: "column",
    gap: space.s3,
    paddingInline: space.s3,
    paddingBlock: space.s4,
    maxHeight: "100vh",
    boxSizing: "border-box",
    overflowY: "auto",
    position: "sticky",
    top: 0,
  },
});

export function TreeSidebar({
  tree,
  activeSlug,
  treeKind,
  defaultExpandAll = false,
}: TreeSidebarProps) {
  const copy = COPY[treeKind];
  const [query, setQuery] = useState("");
  const [expandedKeys, setExpandedKeys] = useState<Set<Key>>(() => {
    if (defaultExpandAll) {
      const folderIds: string[] = [];
      collectFolderIds(tree, folderIds);
      return new Set<Key>(folderIds);
    }
    return new Set<Key>(activeSlug === null ? [] : findFolderAncestors(tree, activeSlug));
  });

  const { tree: filteredTree } = useMemo(() => filterTree(tree, query), [tree, query]);

  // 検索に一致したフォルダを開く。開いたフォルダは検索を消しても閉じない。
  const handleQueryChange = useCallback(
    (nextQuery: string) => {
      setQuery(nextQuery);
      if (nextQuery.trim() === "") return;
      const { matchedFolderIds } = filterTree(tree, nextQuery);
      setExpandedKeys((prev) => new Set<Key>([...prev, ...matchedFolderIds]));
    },
    [tree],
  );

  return (
    <div {...stylex.props(styles.root)}>
      <TreeSearch
        value={query}
        onChange={handleQueryChange}
        placeholder={copy.searchPlaceholder}
        ariaLabel={copy.searchAriaLabel}
      />
      <ContentTree
        tree={filteredTree}
        expandedKeys={expandedKeys}
        onExpandedChange={setExpandedKeys}
        activeSlug={activeSlug}
        contentType={treeKind}
        ariaLabel={copy.ariaLabel}
        emptyMessage={copy.emptyMessage}
      />
    </div>
  );
}
