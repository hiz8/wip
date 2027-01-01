import { createFileRoute } from "@tanstack/react-router";
import { SitePageView } from "@/components/site/SitePageView.tsx";
import { makeTitle } from "@/lib/seo/title.ts";
import { getSitePageData } from "@/server/sitePages.ts";

const PAGE_DESCRIPTION = "hiz とこのサイトについて。";

export const Route = createFileRoute("/about/")({
  loader: () => getSitePageData({ data: { page: "about" } }),
  head: () => ({
    meta: [{ title: makeTitle("About") }, { name: "description", content: PAGE_DESCRIPTION }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return <SitePageView title="About" page={Route.useLoaderData()} />;
}
