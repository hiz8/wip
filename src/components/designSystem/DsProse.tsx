import { useMemo } from "react";
import { FootnoteSection } from "@/components/content/FootnoteSection.tsx";
import type { DsPageDto } from "@/server/designSystem.ts";

interface DsProseProps {
  /** 本文の Markdown がないときは null。 */
  page: DsPageDto | null;
}

/** Vault の Markdown から変換した本文と脚注。 */
export function DsProse({ page }: DsProseProps) {
  const contentHtml = useMemo(() => ({ __html: page?.html ?? "" }), [page?.html]);
  if (page === null) return null;
  return (
    <>
      <div data-content-body data-pagefind-body dangerouslySetInnerHTML={contentHtml} />
      <FootnoteSection footnotes={page.footnotes} />
    </>
  );
}
