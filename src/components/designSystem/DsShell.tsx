import * as stylex from "@stylexjs/stylex";
import { useLoaderData } from "@tanstack/react-router";
import { useMemo, type ReactNode } from "react";
import { Breadcrumb, type CrumbMiddleTo } from "@/components/common/Breadcrumb.tsx";
import { CONTENT_TYPE_LABELS } from "@/components/common/contentTypeLabels.ts";
import { PageHeading } from "@/components/common/PageHeading.tsx";
import { hasToc } from "@/components/content/Toc.tsx";
import { TocDisclosure } from "@/components/content/TocDisclosure.tsx";
import { AppShell } from "@/components/layout/AppShell.tsx";
import { DetailLayout } from "@/components/layout/DetailLayout.tsx";
import { DetailSideColumn } from "@/components/layout/DetailSideColumn.tsx";
import { TreeSidebar } from "@/components/layout/TreeSidebar.tsx";
import type { TocEntry } from "@/types/content.ts";

interface DsShellProps {
  /** Tree の選択行。Tree に行がない一覧ページは null。 */
  activeSlug: string | null;
  crumb: {
    middle?: { label: string; to: Extract<CrumbMiddleTo, `/ds/${string}`> };
    current: string;
  };
  title: string;
  lead?: string | undefined;
  /** 省略時は目次なし。 */
  toc?: readonly TocEntry[] | undefined;
  hasMarginalia: boolean;
  /**
   * 見出しと補足文を Pagefind の索引対象にする。本文が Vault 由来でないページで使う
   * (data-pagefind-body の外にある要素は索引されないため)。
   */
  indexHeading?: boolean;
  children: ReactNode;
}

// toc の既定値。props の既定値に [] を直接書くと、描画のたびに新しい配列になり useMemo が無効になる。
const NO_TOC: readonly TocEntry[] = [];

// 同一ファイルのフラットな文字列 const にする理由は AppShell.tsx を参照。
// 上限が .98 の理由は DetailLayout.tsx を参照。
const BP_DESKTOP_ONLY = "@media (min-width: 1024px) and (max-width: 1279.98px)";

const styles = stylex.create({
  // DetailLayout の side 列を置けない 1024-1279px で、目次を本文の前に出す。
  sideFallback: {
    display: { default: "none", [BP_DESKTOP_ONLY]: "block" },
  },
});

/** Design System の全ページが共有する枠。`/ds` ルートの配下で使う。 */
export function DsShell({
  activeSlug,
  crumb,
  title,
  lead,
  toc = NO_TOC,
  hasMarginalia,
  indexHeading = false,
  children,
}: DsShellProps) {
  const tree = useLoaderData({ from: "/ds" });
  // useMemo の理由は DetailShell.tsx のコメントを参照。
  const treeSidebar = useMemo(
    () => <TreeSidebar tree={tree} activeSlug={activeSlug} treeKind="ds" defaultExpandAll />,
    [tree, activeSlug],
  );
  const side = useMemo(() => (hasToc(toc) ? <DetailSideColumn toc={toc} /> : undefined), [toc]);
  const middleLabel = crumb.middle?.label;
  const middleTo = crumb.middle?.to;
  const { current } = crumb;
  const header = useMemo(
    () => (
      <>
        <Breadcrumb
          rootLabel={CONTENT_TYPE_LABELS.ds}
          rootTo="/ds"
          middle={middleLabel}
          middleTo={middleTo}
          current={current}
        />
        <div data-pagefind-body={indexHeading ? "" : undefined}>
          <PageHeading title={title} lead={lead} />
        </div>
      </>
    ),
    [middleLabel, middleTo, current, title, lead, indexHeading],
  );

  return (
    <AppShell variant="detail" treeSidebar={treeSidebar}>
      <DetailLayout hasMarginalia={hasMarginalia} header={header} side={side}>
        <div {...stylex.props(styles.sideFallback)}>
          <TocDisclosure entries={toc} />
        </div>
        {children}
      </DetailLayout>
    </AppShell>
  );
}
