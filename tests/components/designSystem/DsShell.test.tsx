// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

function MockPagefindUI() {
  // 何もしない
}
vi.mock("/pagefind/pagefind-ui.js", () => ({ PagefindUI: MockPagefindUI }));

import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { DsShell } from "@/components/designSystem/DsShell.tsx";
import type { TreeNode } from "@/lib/tree/buildTree.ts";
import type { TocEntry } from "@/types/content.ts";

const leaf = (slug: string, title: string, href: string): TreeNode => ({
  kind: "note",
  id: `ds:${slug}`,
  slug,
  title,
  path: slug,
  href,
});

const dsTree: TreeNode[] = [
  leaf("overview", "Overview", "/ds"),
  leaf("principles", "Principles", "/ds/principles"),
];

const crumb = {
  middle: { label: "Guidelines", to: "/ds/guidelines" },
  current: "ガイドライン A",
} as const;

const children = <p>本文の子要素</p>;

function renderShell(toc: readonly TocEntry[], indexHeading = false) {
  const rootRoute = createRootRoute({ component: () => <Outlet /> });
  // DsShell が useLoaderData({ from: "/ds" }) で読むため、実ルートと同じ id にする。
  const dsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/ds",
    loader: () => dsTree,
    component: () => <Outlet />,
  });
  const indexRoute = createRoute({
    getParentRoute: () => dsRoute,
    path: "/",
    component: () => (
      <DsShell
        activeSlug={null}
        crumb={crumb}
        title="ガイドライン A"
        lead="補足"
        toc={toc}
        hasMarginalia={false}
        indexHeading={indexHeading}
      >
        {children}
      </DsShell>
    ),
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([dsRoute.addChildren([indexRoute])]),
    history: createMemoryHistory({ initialEntries: ["/ds"] }),
  });
  return render(<RouterProvider router={router} />);
}

describe("DsShell", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        matches: false,
        media: "",
        addEventListener: () => {},
        removeEventListener: () => {},
      })),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("パンくず・見出し・補足文・子要素を描画する", async () => {
    renderShell([]);
    const breadcrumb = await screen.findByRole("navigation", { name: "パンくず" });
    expect(within(breadcrumb).getByRole("link", { name: "Design System" })).toHaveAttribute(
      "href",
      "/ds",
    );
    expect(within(breadcrumb).getByRole("link", { name: "Guidelines" })).toHaveAttribute(
      "href",
      "/ds/guidelines",
    );
    expect(screen.getByRole("heading", { level: 1, name: "ガイドライン A" })).toBeInTheDocument();
    expect(screen.getByText("補足")).toBeInTheDocument();
    expect(screen.getByText("本文の子要素")).toBeInTheDocument();
    // Tree は /ds の loader の戻り値を表示する
    expect(screen.getByRole("row", { name: "Principles" })).toBeInTheDocument();
  });

  it("目次が空なら目次の見出しを描画しない", async () => {
    renderShell([]);
    await screen.findByText("本文の子要素");
    expect(screen.queryByRole("navigation", { name: "Contents" })).toBeNull();
    expect(screen.queryByText("Contents")).toBeNull();
  });

  it("目次があれば目次を描画する", async () => {
    // 目次は見出しが 2 つ以上のときに出る (hasToc)
    renderShell([
      { depth: 2, text: "節 1", id: "s1" },
      { depth: 2, text: "節 2", id: "s2" },
    ]);
    await screen.findByText("本文の子要素");
    // side 列と折りたたみの両方が DOM にあり、CSS で出し分ける
    const links = screen.getAllByRole("link", { name: "節 1" });
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("href", "#s1");
  });

  it("indexHeading のときだけ見出しと補足文を検索対象にする", async () => {
    renderShell([], true);
    const heading = await screen.findByRole("heading", { level: 1 });
    expect(heading.closest("[data-pagefind-body]")).not.toBeNull();
    expect(screen.getByText("補足").closest("[data-pagefind-body]")).not.toBeNull();
    // パンくずは検索対象にしない
    expect(
      screen.getByRole("navigation", { name: "パンくず" }).closest("[data-pagefind-body]"),
    ).toBeNull();
  });

  it("indexHeading がなければ見出しを検索対象にしない", async () => {
    renderShell([]);
    const heading = await screen.findByRole("heading", { level: 1 });
    expect(heading.closest("[data-pagefind-body]")).toBeNull();
  });
});
