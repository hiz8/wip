// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DemoFrame } from "@/components/designSystem/DemoFrame.tsx";
import { DS_COMPONENT_DEMOS } from "@/components/designSystem/demos.tsx";
import { DS_COMPONENTS } from "@/lib/designSystem/components.ts";

const ALLOWED_HREFS = ["/notes"];

function renderDemos(slug: string) {
  return render(
    <>
      {(DS_COMPONENT_DEMOS[slug] ?? []).map((demo) => (
        <DemoFrame key={demo.title} title={demo.title}>
          {demo.render()}
        </DemoFrame>
      ))}
    </>,
  );
}

describe("DS_COMPONENT_DEMOS", () => {
  beforeEach(() => {
    window.localStorage.clear();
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

  it("レジストリのデモはメタデータと 1 対 1 に対応する", () => {
    expect(Object.keys(DS_COMPONENT_DEMOS).toSorted()).toEqual(
      DS_COMPONENTS.map((c) => c.slug).toSorted(),
    );
    for (const demos of Object.values(DS_COMPONENT_DEMOS)) {
      expect(demos.length).toBeGreaterThan(0);
    }
  });

  it.each(DS_COMPONENTS.map((c) => c.slug))("%s のデモが例外なく描画できる", (slug) => {
    renderDemos(slug);
    // 中身のない枠は見本になっていない
    expect(document.querySelector("[data-pagefind-ignore]:empty")).toBeNull();
    for (const demo of DS_COMPONENT_DEMOS[slug] ?? []) {
      expect(screen.getByRole("heading", { level: 2, name: demo.title })).toBeInTheDocument();
    }
  });

  it("デモ内のリンクは固定の既存ページだけを指す", () => {
    for (const { slug } of DS_COMPONENTS) {
      const { container, unmount } = renderDemos(slug);
      for (const link of container.querySelectorAll("a[href]")) {
        expect(ALLOWED_HREFS).toContain(link.getAttribute("href"));
      }
      unmount();
    }
  });

  it("ThemeToggle のデモはナビ用の下地の上に描画する", () => {
    renderDemos("ThemeToggle");
    // 下地がないと、ライトテーマでは白いアイコンが地色に溶けて見えない
    expect(screen.getByRole("button").closest('[data-demo-surface="nav"]')).not.toBeNull();
  });

  it("Icon の種類デモは種類名をテキストとして表示する", () => {
    renderDemos("Icon");
    for (const type of ["home", "notebook", "notes", "book", "blog", "works", "github", "global"]) {
      expect(screen.getByText(type, { exact: true })).toBeInTheDocument();
    }
    // 名前はテキストで読めるため、アイコンは装飾にする
    expect(screen.queryByRole("img", { name: "notebook" })).toBeNull();
  });

  it("DemoFrame はデモ領域を検索対象から外す", () => {
    render(
      <DemoFrame title="基本">
        <span>デモの中身</span>
      </DemoFrame>,
    );
    expect(screen.getByText("デモの中身").closest("[data-pagefind-ignore]")).not.toBeNull();
    // 見出しは検索対象に残す
    expect(
      screen.getByRole("heading", { name: "基本" }).closest("[data-pagefind-ignore]"),
    ).toBeNull();
  });
});
