import * as stylex from "@stylexjs/stylex";
import { useMemo, type ReactNode } from "react";
import { AppShell } from "./AppShell.tsx";
import { DetailLayout } from "./DetailLayout.tsx";
import { DetailSideColumn } from "./DetailSideColumn.tsx";
import { TreeSidebar } from "./TreeSidebar.tsx";
import { FootnoteSection } from "@/components/content/FootnoteSection.tsx";
import { hasToc } from "@/components/content/Toc.tsx";
import { TocDisclosure } from "@/components/content/TocDisclosure.tsx";
import { Backlinks } from "@/components/common/Backlinks.tsx";
import { Breadcrumb } from "@/components/common/Breadcrumb.tsx";
import type { CrumbRootTo } from "@/components/common/Breadcrumb.tsx";
import { TagChips } from "@/components/common/TagChips.tsx";
import type { TreeNode } from "@/lib/tree/buildTree.ts";
import type {
  BacklinkRef,
  CalloutEntry,
  ContentType,
  FootnoteEntry,
  TocEntry,
} from "@/types/content.ts";
import { colors, space } from "@/styles/tokens.stylex.ts";

/** 詳細ページのパンくず。to はカテゴリトップへ戻るリンクになる。 */
export interface DetailCrumb {
  to: CrumbRootTo;
  label: string;
  /** 中間セグメント (Notes のフォルダ名、Glossary のかな行など)。null は省略。 */
  middle?: string | null;
  current: string;
}

interface DetailShellProps {
  tree: readonly TreeNode[];
  // Blog に個別詳細ページはない (docs/blog-spec.md) ため、DetailShell は
  // Notes / Glossary / Books のみを扱う。
  treeKind: Exclude<ContentType, "blog">;
  activeSlug: string;
  toc: readonly TocEntry[];
  backlinks: readonly BacklinkRef[];
  crumb: DetailCrumb;
  header: ReactNode;
  tags: readonly string[];
  html: string;
  footnotes: readonly FootnoteEntry[];
  callouts: readonly CalloutEntry[];
}

// 同一ファイルのフラットな文字列 const にする理由は AppShell.tsx を参照。
// 上限が .98 の理由は DetailLayout.tsx を参照。
const BP_DESKTOP_ONLY = "@media (min-width: 1024px) and (max-width: 1279.98px)";

const styles = stylex.create({
  // DetailLayout の side 列を置けない 1024-1279px で、目次とバックリンクを本文の前後に出す。
  sideFallback: {
    display: { default: "none", [BP_DESKTOP_ONLY]: "block" },
  },
  backlinks: {
    clear: "both",
    marginTop: space.s6,
    paddingTop: space.s5,
    borderBlockStartWidth: 1,
    borderBlockStartStyle: "solid",
    borderBlockStartColor: colors.borderSubtle,
  },
  tags: {
    marginTop: space.s2,
    marginBottom: space.s4,
  },
  content: {
    color: colors.textPrimary,
  },
});

export function DetailShell({
  tree,
  treeKind,
  activeSlug,
  toc,
  backlinks,
  crumb,
  header,
  tags,
  html,
  footnotes,
  callouts,
}: DetailShellProps) {
  // 下の useMemo ラッパーは、プロジェクトの react-perf lint ルール
  // (jsx-no-jsx-as-prop, jsx-no-new-object-as-prop) を満たすため、JSX/オブジェクト
  // の prop identity を安定させる。
  const treeSidebar = useMemo(
    () => <TreeSidebar tree={tree} activeSlug={activeSlug} treeKind={treeKind} />,
    [tree, activeSlug, treeKind],
  );
  const hasSide = hasToc(toc) || backlinks.length > 0;
  const side = useMemo(
    () => (hasSide ? <DetailSideColumn toc={toc} backlinks={backlinks} /> : undefined),
    [hasSide, toc, backlinks],
  );
  const { label: rootLabel, to: rootTo, middle, current } = crumb;
  const pageHeader = useMemo(
    () => (
      <>
        <Breadcrumb rootLabel={rootLabel} rootTo={rootTo} middle={middle} current={current} />
        {header}
        {tags.length > 0 ? (
          <div {...stylex.props(styles.tags)}>
            <TagChips type={treeKind} tags={tags} />
          </div>
        ) : null}
      </>
    ),
    [rootLabel, rootTo, middle, current, header, tags, treeKind],
  );
  const contentHtml = useMemo(() => ({ __html: html }), [html]);
  const hasMarginalia = callouts.length > 0 || footnotes.length > 0;

  return (
    <AppShell variant="detail" treeSidebar={treeSidebar}>
      <DetailLayout hasMarginalia={hasMarginalia} header={pageHeader} side={side}>
        <div {...stylex.props(styles.sideFallback)}>
          <TocDisclosure entries={toc} />
        </div>
        <div
          data-content-body
          data-pagefind-body
          {...stylex.props(styles.content)}
          dangerouslySetInnerHTML={contentHtml}
        />
        <FootnoteSection footnotes={footnotes} />
        {backlinks.length > 0 ? (
          <div {...stylex.props(styles.sideFallback, styles.backlinks)}>
            <Backlinks links={backlinks} />
          </div>
        ) : null}
      </DetailLayout>
    </AppShell>
  );
}
