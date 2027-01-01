import { createFileRoute } from "@tanstack/react-router";
import { DsProse } from "@/components/designSystem/DsProse.tsx";
import { DsShell } from "@/components/designSystem/DsShell.tsx";
import { hasDsMarginalia } from "@/components/designSystem/hasDsMarginalia.ts";
import { SITE_DESCRIPTION } from "@/lib/config/static.ts";
import { makeTitle } from "@/lib/seo/title.ts";
import { DS_TREE_SLUG } from "@/lib/tree/buildDsTree.ts";
import { getDsStaticPageData } from "@/server/designSystem.ts";

const CRUMB = { current: "Principles" };
const NO_TOC: never[] = [];

export const Route = createFileRoute("/ds/principles")({
  loader: () => getDsStaticPageData({ data: { page: "principles" } }),
  head: ({ loaderData }) => ({
    meta: [
      { title: makeTitle(`${loaderData?.title ?? "Principles"} - Design System`) },
      { name: "description", content: loaderData?.summary ?? SITE_DESCRIPTION },
    ],
  }),
  component: PrinciplesPage,
});

function PrinciplesPage() {
  const page = Route.useLoaderData();
  return (
    <DsShell
      activeSlug={DS_TREE_SLUG.principles}
      crumb={CRUMB}
      title={page?.title ?? "Principles"}
      toc={page?.toc ?? NO_TOC}
      hasMarginalia={hasDsMarginalia(page)}
    >
      <DsProse page={page} />
    </DsShell>
  );
}
