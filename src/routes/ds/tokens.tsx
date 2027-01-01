import { createFileRoute } from "@tanstack/react-router";
import { DsShell } from "@/components/designSystem/DsShell.tsx";
import { TOKEN_SECTIONS, TokenTables } from "@/components/designSystem/TokenTables.tsx";
import { makeTitle } from "@/lib/seo/title.ts";
import { DS_TREE_SLUG } from "@/lib/tree/buildDsTree.ts";
import type { TocEntry } from "@/types/content.ts";

const CRUMB = { current: "Tokens" };
const LEAD = "サイト全体で使うデザイントークン。";
const TOC: readonly TocEntry[] = TOKEN_SECTIONS.map(({ id, title }) => ({
  depth: 2,
  id,
  text: title,
}));

export const Route = createFileRoute("/ds/tokens")({
  head: () => ({
    meta: [{ title: makeTitle("Tokens - Design System") }, { name: "description", content: LEAD }],
  }),
  component: TokensPage,
});

function TokensPage() {
  return (
    <DsShell
      activeSlug={DS_TREE_SLUG.tokens}
      crumb={CRUMB}
      title="Tokens"
      lead={LEAD}
      toc={TOC}
      hasMarginalia={false}
      indexHeading
    >
      <TokenTables />
    </DsShell>
  );
}
