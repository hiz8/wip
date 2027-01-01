import { useMemo } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { DsLinkList, DsLinkListItem } from "@/components/designSystem/DsLinkList.tsx";
import { DsShell } from "@/components/designSystem/DsShell.tsx";
import { SITE_DESCRIPTION } from "@/lib/config/static.ts";
import { DS_COMPONENTS, type DsComponentMeta } from "@/lib/designSystem/components.ts";
import { makeTitle } from "@/lib/seo/title.ts";

const CRUMB = { current: "Components" };
const NO_TOC: never[] = [];

export const Route = createFileRoute("/ds/components/")({
  head: () => ({
    meta: [
      { title: makeTitle("Components - Design System") },
      { name: "description", content: SITE_DESCRIPTION },
    ],
  }),
  component: ComponentListPage,
});

function ComponentListPage() {
  return (
    <DsShell activeSlug={null} crumb={CRUMB} title="Components" toc={NO_TOC} hasMarginalia={false}>
      <DsLinkList>
        {DS_COMPONENTS.map((component) => (
          <ComponentItem key={component.slug} {...component} />
        ))}
      </DsLinkList>
    </DsShell>
  );
}

function ComponentItem({ slug, name, summary }: DsComponentMeta) {
  const params = useMemo(() => ({ slug }), [slug]);
  return (
    <DsLinkListItem summary={summary}>
      <Link to="/ds/components/$slug" params={params}>
        {name}
      </Link>
    </DsLinkListItem>
  );
}
