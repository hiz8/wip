import { useMemo } from "react";
import { PageHeading } from "@/components/common/PageHeading.tsx";
import { FootnoteSection } from "@/components/content/FootnoteSection.tsx";
import { AppShell } from "@/components/layout/AppShell.tsx";
import { DetailLayout } from "@/components/layout/DetailLayout.tsx";
import type { SitePageData } from "@/server/sitePages.ts";

interface SitePageViewProps {
  title: string;
  /** 本文の Markdown がない、または非公開のときは null。見出しだけを表示する。 */
  page: SitePageData | null;
}

// Vault の `_site/` にある Markdown を 1 ページとして表示する (/about、/now)。
export function SitePageView({ title, page }: SitePageViewProps) {
  const header = useMemo(() => <PageHeading title={title} />, [title]);
  const contentHtml = useMemo(() => ({ __html: page?.html ?? "" }), [page?.html]);
  const hasMarginalia = page !== null && (page.callouts.length > 0 || page.footnotes.length > 0);

  return (
    <AppShell variant="list">
      <DetailLayout hasMarginalia={hasMarginalia} header={header}>
        {page === null ? null : (
          <>
            <div data-content-body data-pagefind-body dangerouslySetInnerHTML={contentHtml} />
            <FootnoteSection footnotes={page.footnotes} />
          </>
        )}
      </DetailLayout>
    </AppShell>
  );
}
