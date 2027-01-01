import * as stylex from "@stylexjs/stylex";
import { useMemo } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { DemoFrame } from "@/components/designSystem/DemoFrame.tsx";
import { DS_COMPONENT_DEMOS } from "@/components/designSystem/demos.tsx";
import { DsProse } from "@/components/designSystem/DsProse.tsx";
import { DsShell } from "@/components/designSystem/DsShell.tsx";
import { hasDsMarginalia } from "@/components/designSystem/hasDsMarginalia.ts";
import { SITE_DESCRIPTION } from "@/lib/config/static.ts";
import { DS_COMPONENTS } from "@/lib/designSystem/components.ts";
import { makeTitle } from "@/lib/seo/title.ts";
import { dsComponentTreeSlug } from "@/lib/tree/buildDsTree.ts";
import { getDsComponentDocData } from "@/server/designSystem.ts";
import { colors, space } from "@/styles/tokens.stylex.ts";

const NO_TOC: never[] = [];

const styles = stylex.create({
  doc: {
    paddingTop: space.s6,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: colors.borderSubtle,
  },
});

export const Route = createFileRoute("/ds/components/$slug")({
  loader: async ({ params }) => {
    const meta = DS_COMPONENTS.find((component) => component.slug === params.slug);
    if (!meta) {
      throw notFound();
    }
    const doc = await getDsComponentDocData({ data: { slug: meta.slug } });
    return { meta, doc };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: makeTitle(`${loaderData?.meta.name ?? "Components"} - Design System`) },
      { name: "description", content: loaderData?.meta.summary ?? SITE_DESCRIPTION },
    ],
  }),
  component: ComponentPage,
});

function ComponentPage() {
  const { meta, doc } = Route.useLoaderData();
  const crumb = useMemo(
    () => ({
      middle: { label: "Components", to: "/ds/components" as const },
      current: meta.name,
    }),
    [meta.name],
  );
  return (
    <DsShell
      activeSlug={dsComponentTreeSlug(meta.slug)}
      crumb={crumb}
      title={meta.name}
      lead={meta.summary}
      toc={doc?.toc ?? NO_TOC}
      hasMarginalia={hasDsMarginalia(doc)}
      indexHeading
    >
      <div data-pagefind-body>
        {(DS_COMPONENT_DEMOS[meta.slug] ?? []).map((demo) => (
          <DemoFrame key={demo.title} title={demo.title}>
            {demo.render()}
          </DemoFrame>
        ))}
      </div>
      {doc === null ? null : (
        <div {...stylex.props(styles.doc)}>
          <DsProse page={doc} />
        </div>
      )}
    </DsShell>
  );
}
