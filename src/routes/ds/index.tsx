import * as stylex from "@stylexjs/stylex";
import { Link, createFileRoute } from "@tanstack/react-router";
import { DsLinkList, DsLinkListItem } from "@/components/designSystem/DsLinkList.tsx";
import { DsProse } from "@/components/designSystem/DsProse.tsx";
import { DsShell } from "@/components/designSystem/DsShell.tsx";
import { hasDsMarginalia } from "@/components/designSystem/hasDsMarginalia.ts";
import { SITE_DESCRIPTION } from "@/lib/config/static.ts";
import { makeTitle } from "@/lib/seo/title.ts";
import { DS_TREE_SLUG } from "@/lib/tree/buildDsTree.ts";
import { getDsStaticPageData } from "@/server/designSystem.ts";
import { space } from "@/styles/tokens.stylex.ts";

const CRUMB = { current: "Overview" };
const NO_TOC: never[] = [];

const styles = stylex.create({
  // 本文の末尾に float した Marginalia の下にリンク一覧を置く。
  afterProse: {
    clear: "both",
    marginTop: space.s6,
  },
});

export const Route = createFileRoute("/ds/")({
  loader: () => getDsStaticPageData({ data: { page: "index" } }),
  head: ({ loaderData }) => ({
    meta: [
      { title: makeTitle("Design System") },
      { name: "description", content: loaderData?.summary ?? SITE_DESCRIPTION },
    ],
  }),
  component: DesignSystemPage,
});

function DesignSystemPage() {
  const page = Route.useLoaderData();
  return (
    <DsShell
      activeSlug={DS_TREE_SLUG.overview}
      crumb={CRUMB}
      title={page?.title ?? "Design System"}
      toc={NO_TOC}
      hasMarginalia={hasDsMarginalia(page)}
    >
      <DsProse page={page} />
      <div {...stylex.props(page !== null && styles.afterProse)}>
        <DsLinkList>
          <DsLinkListItem summary="このデザインシステムを貫く原則。">
            <Link to="/ds/principles">Principles</Link>
          </DsLinkListItem>
          <DsLinkListItem summary="個別の UI についての設計ガイドライン。">
            <Link to="/ds/guidelines">Guidelines</Link>
          </DsLinkListItem>
          <DsLinkListItem summary="色・余白・角丸・文字・影のデザイントークン。">
            <Link to="/ds/tokens">Tokens</Link>
          </DsLinkListItem>
          <DsLinkListItem summary="サイトを構成する UI コンポーネント。">
            <Link to="/ds/components">Components</Link>
          </DsLinkListItem>
        </DsLinkList>
      </div>
    </DsShell>
  );
}
