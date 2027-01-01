import { createFileRoute } from "@tanstack/react-router";
import { SitePageView } from "@/components/site/SitePageView.tsx";
import { makeTitle } from "@/lib/seo/title.ts";
import { getSitePageData } from "@/server/sitePages.ts";

const PAGE_DESCRIPTION = "hiz が今取り組んでいること。";

export const Route = createFileRoute("/now/")({
  loader: () => getSitePageData({ data: { page: "now" } }),
  head: () => ({
    meta: [{ title: makeTitle("Now") }, { name: "description", content: PAGE_DESCRIPTION }],
  }),
  component: NowPage,
});

function NowPage() {
  return <SitePageView title="Now" page={Route.useLoaderData()} />;
}
