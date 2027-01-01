import { useMemo } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { DsProse } from "@/components/designSystem/DsProse.tsx";
import { DsShell } from "@/components/designSystem/DsShell.tsx";
import { hasDsMarginalia } from "@/components/designSystem/hasDsMarginalia.ts";
import { SITE_DESCRIPTION } from "@/lib/config/static.ts";
import { makeTitle } from "@/lib/seo/title.ts";
import { dsGuidelineTreeSlug } from "@/lib/tree/buildDsTree.ts";
import { getDsGuidelineData } from "@/server/designSystem.ts";

export const Route = createFileRoute("/ds/guidelines/$slug")({
  loader: async ({ params }) => {
    const page = await getDsGuidelineData({ data: { slug: params.slug } });
    if (!page) {
      throw notFound();
    }
    return page;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: makeTitle(`${loaderData?.title ?? "Guidelines"} - Design System`) },
      { name: "description", content: loaderData?.summary ?? SITE_DESCRIPTION },
    ],
  }),
  component: GuidelinePage,
});

function GuidelinePage() {
  const page = Route.useLoaderData();
  const crumb = useMemo(
    () => ({
      middle: { label: "Guidelines", to: "/ds/guidelines" as const },
      current: page.title,
    }),
    [page.title],
  );
  return (
    <DsShell
      activeSlug={dsGuidelineTreeSlug(page.slug)}
      crumb={crumb}
      title={page.title}
      toc={page.toc}
      hasMarginalia={hasDsMarginalia(page)}
    >
      <DsProse page={page} />
    </DsShell>
  );
}
