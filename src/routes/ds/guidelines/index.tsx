import { useMemo } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { DsLinkList, DsLinkListItem } from "@/components/designSystem/DsLinkList.tsx";
import { DsShell } from "@/components/designSystem/DsShell.tsx";
import { SITE_DESCRIPTION } from "@/lib/config/static.ts";
import { makeTitle } from "@/lib/seo/title.ts";
import { getDsGuidelineListData, type DsPageDto } from "@/server/designSystem.ts";

const CRUMB = { current: "Guidelines" };
const NO_TOC: never[] = [];

export const Route = createFileRoute("/ds/guidelines/")({
  loader: () => getDsGuidelineListData(),
  head: () => ({
    meta: [
      { title: makeTitle("Guidelines - Design System") },
      { name: "description", content: SITE_DESCRIPTION },
    ],
  }),
  component: GuidelineListPage,
});

function GuidelineListPage() {
  const guidelines = Route.useLoaderData();
  return (
    <DsShell activeSlug={null} crumb={CRUMB} title="Guidelines" toc={NO_TOC} hasMarginalia={false}>
      <DsLinkList emptyMessage="ガイドラインはまだありません。">
        {guidelines.map((guideline) => (
          <GuidelineItem key={guideline.slug} {...guideline} />
        ))}
      </DsLinkList>
    </DsShell>
  );
}

function GuidelineItem({ slug, title, summary }: Pick<DsPageDto, "slug" | "title" | "summary">) {
  const params = useMemo(() => ({ slug }), [slug]);
  return (
    <DsLinkListItem summary={summary}>
      <Link to="/ds/guidelines/$slug" params={params}>
        {title}
      </Link>
    </DsLinkListItem>
  );
}
