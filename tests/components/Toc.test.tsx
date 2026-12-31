// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toc } from "@/components/content/Toc.tsx";
import type { TocEntry } from "@/types/content.ts";

interface IOEntryStub {
  target: Element;
  isIntersecting: boolean;
  boundingClientRect: { top: number };
}

interface ObserverInstance {
  callback: (entries: IOEntryStub[]) => void;
  targets: Set<Element>;
  fire: (entries: IOEntryStub[]) => void;
}

function installIntersectionObserver(): ObserverInstance[] {
  const instances: ObserverInstance[] = [];
  class MockIntersectionObserver {
    callback: (entries: IOEntryStub[]) => void;
    targets = new Set<Element>();
    constructor(cb: (entries: IOEntryStub[]) => void) {
      this.callback = cb;
      instances.push({
        callback: cb,
        targets: this.targets,
        fire: (entries) => cb(entries),
      });
    }
    observe(el: Element) {
      this.targets.add(el);
    }
    unobserve(el: Element) {
      this.targets.delete(el);
    }
    disconnect() {
      this.targets.clear();
    }
    takeRecords() {
      return [];
    }
  }
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  return instances;
}

const ENTRIES: readonly TocEntry[] = [
  { depth: 2, text: "First", id: "first" },
  { depth: 3, text: "Nested", id: "nested" },
  { depth: 2, text: "Second", id: "second" },
];

// rehypeSectionize が生成する構造をミラーする: 各 h2 は
// <section data-heading-id> を包み、h3 の section は親の h2 の内側にネストする。
function appendSections(entries: readonly TocEntry[]): Map<string, HTMLElement> {
  const byId = new Map<string, HTMLElement>();
  let current: HTMLElement | null = null;
  for (const entry of entries) {
    const section = document.createElement("section");
    section.dataset["headingId"] = entry.id;
    const h = document.createElement(entry.depth === 3 ? "h3" : "h2");
    h.id = entry.id;
    h.textContent = entry.text;
    section.append(h);
    byId.set(entry.id, section);
    if (entry.depth === 2) {
      document.body.append(section);
      current = section;
    } else if (current) {
      current.append(section);
    } else {
      document.body.append(section);
    }
  }
  return byId;
}

const NO_ENTRIES: readonly TocEntry[] = [];
// ENTRIES と id を共有しつつ一覧としては異なる目次。古い active が残っていれば検出できる。
const SAME_ID_ENTRIES = ENTRIES.filter((entry) => entry.depth === 2);
const SINGLE_ENTRY: readonly TocEntry[] = [{ depth: 2, text: "Only", id: "only" }];

// 単一の要素で getBoundingClientRect をスタブする。restore 用のコールバックを
// 返すため、各テストは後続のテストへ spy を漏らさずにクリーンアップできる。
function stubRect(el: Element, rect: Partial<DOMRect>): () => void {
  const full = {
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    width: 0,
    height: 0,
    x: 0,
    y: 0,
    toJSON: () => ({}),
    ...rect,
  } as DOMRect;
  const spy = vi.spyOn(el, "getBoundingClientRect").mockReturnValue(full);
  return () => spy.mockRestore();
}

function activeLinks(): Set<string> {
  const nav = screen.getByRole("navigation", { name: "Contents" });
  const active = new Set<string>();
  for (const a of nav.querySelectorAll<HTMLAnchorElement>("a")) {
    if (a.getAttribute("aria-current") === "location") {
      active.add(a.textContent ?? "");
    }
  }
  return active;
}

describe("Toc", () => {
  let instances: ObserverInstance[] = [];

  beforeEach(() => {
    instances = installIntersectionObserver();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  it("renders nothing when there are no entries", () => {
    const { container } = render(<Toc entries={NO_ENTRIES} />);
    expect(container.firstChild).toBeNull();
  });

  it("highlights every TOC entry whose section is currently visible", () => {
    const byId = appendSections(ENTRIES);
    render(<Toc entries={ENTRIES} />);
    const observer = instances[0]!;
    act(() => {
      observer.fire([
        { target: byId.get("first")!, isIntersecting: true, boundingClientRect: { top: 0 } },
        { target: byId.get("nested")!, isIntersecting: true, boundingClientRect: { top: 100 } },
      ]);
    });
    expect(activeLinks()).toEqual(new Set(["First", "Nested"]));
  });

  it("drops a TOC entry from active when its section leaves the viewport", () => {
    const byId = appendSections(ENTRIES);
    render(<Toc entries={ENTRIES} />);
    const observer = instances[0]!;
    act(() => {
      observer.fire([
        { target: byId.get("first")!, isIntersecting: true, boundingClientRect: { top: 0 } },
        { target: byId.get("nested")!, isIntersecting: true, boundingClientRect: { top: 100 } },
      ]);
    });
    act(() => {
      observer.fire([
        {
          target: byId.get("nested")!,
          isIntersecting: false,
          boundingClientRect: { top: -50 },
        },
      ]);
    });
    expect(activeLinks()).toEqual(new Set(["First"]));
  });

  it("対応する section がない見出し一覧に変わったら active を解除する", () => {
    const sections = appendSections(ENTRIES);
    const { rerender } = render(<Toc entries={ENTRIES} />);
    const target = sections.get("first")!;
    act(() => {
      instances[0]!.fire([{ target, isIntersecting: true, boundingClientRect: { top: 0 } }]);
    });
    expect(activeLinks()).toEqual(new Set(["First"]));

    for (const section of sections.values()) section.remove();
    rerender(<Toc entries={SAME_ID_ENTRIES} />);
    expect(activeLinks()).toEqual(new Set());
  });

  it("ignores the spurious initial 'not intersecting' callback", () => {
    const byId = appendSections(ENTRIES);
    render(<Toc entries={ENTRIES} />);
    const observer = instances[0]!;
    act(() => {
      observer.fire(
        ENTRIES.map((entry) => ({
          target: byId.get(entry.id)!,
          isIntersecting: false,
          boundingClientRect: { top: 999 },
        })),
      );
    });
    expect(activeLinks().size).toBe(0);
  });

  // rehypeSectionize は h3 の section を親の h2 section の内側にネストするため、
  // h2 はその子要素の範囲全体にわたって active のままになる。topActiveId は
  // 代わりに最初の active な h3 を選び、active な h3 がないときは最上位の active な
  // h2 にフォールバックする。次の 2 ケースは、sync-scroll の effect がどのリンクを
  // 対象にするかを観察して両方の分岐を固定する。
  it("scrolls the nav to the first active h3 even when the parent h2 is also active", () => {
    const byId = appendSections(ENTRIES);
    const { container } = render(<Toc entries={ENTRIES} />);
    const nav = container.querySelector("nav")!;
    const firstLink = nav.querySelector<HTMLAnchorElement>('[data-toc-id="first"]')!;
    const nestedLink = nav.querySelector<HTMLAnchorElement>('[data-toc-id="nested"]')!;
    // h2 リンクは nav の viewport 内にある (選ばれていれば delta 0)。h3 リンクは
    // nav の下にあるため、それを選ぶと正の delta が生じる。
    const restoreNav = stubRect(nav, { top: 0, bottom: 100 });
    const restoreFirst = stubRect(firstLink, { top: 10, bottom: 30 });
    const restoreNested = stubRect(nestedLink, { top: 200, bottom: 220 });
    const scrollBy = vi.fn<() => void>();
    nav.scrollBy = scrollBy as unknown as Element["scrollBy"];

    const observer = instances[0]!;
    act(() => {
      observer.fire([
        { target: byId.get("first")!, isIntersecting: true, boundingClientRect: { top: 0 } },
        { target: byId.get("nested")!, isIntersecting: true, boundingClientRect: { top: 100 } },
      ]);
    });

    expect(scrollBy).toHaveBeenCalledTimes(1);
    expect(scrollBy).toHaveBeenCalledWith({ top: 120 });
    restoreNav();
    restoreFirst();
    restoreNested();
  });

  it("falls back to the topmost active h2 when no h3 is active", () => {
    const byId = appendSections(ENTRIES);
    const { container } = render(<Toc entries={ENTRIES} />);
    const nav = container.querySelector("nav")!;
    const firstLink = nav.querySelector<HTMLAnchorElement>('[data-toc-id="first"]')!;
    const secondLink = nav.querySelector<HTMLAnchorElement>('[data-toc-id="second"]')!;
    // assertion が区別できるよう delta を別々にする: "first" → 50、
    // "second" → 150。テストは "first" を期待する。
    const restoreNav = stubRect(nav, { top: 0, bottom: 100 });
    const restoreFirst = stubRect(firstLink, { top: 100, bottom: 150 });
    const restoreSecond = stubRect(secondLink, { top: 200, bottom: 250 });
    const scrollBy = vi.fn<() => void>();
    nav.scrollBy = scrollBy as unknown as Element["scrollBy"];

    const observer = instances[0]!;
    act(() => {
      observer.fire([
        { target: byId.get("first")!, isIntersecting: true, boundingClientRect: { top: 0 } },
        { target: byId.get("second")!, isIntersecting: true, boundingClientRect: { top: 100 } },
      ]);
    });

    expect(scrollBy).toHaveBeenCalledTimes(1);
    expect(scrollBy).toHaveBeenCalledWith({ top: 50 });
    restoreNav();
    restoreFirst();
    restoreSecond();
  });

  it("focuses the heading and replaces the URL hash on TOC link click", () => {
    appendSections(ENTRIES);
    render(<Toc entries={ENTRIES} />);
    const heading = document.querySelector<HTMLElement>("#nested")!;
    const scrollIntoView = vi.fn<() => void>();
    heading.scrollIntoView = scrollIntoView as unknown as HTMLElement["scrollIntoView"];
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});

    fireEvent.click(screen.getByRole("link", { name: "Nested" }));

    expect(replaceState).toHaveBeenCalledWith(null, "", "#nested");
    expect(heading.getAttribute("tabindex")).toBe("-1");
    expect(document.activeElement).toBe(heading);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start" });
    replaceState.mockRestore();
  });

  it("leaves modifier-key clicks alone so the browser opens them natively", () => {
    appendSections(ENTRIES);
    render(<Toc entries={ENTRIES} />);
    const heading = document.querySelector<HTMLElement>("#nested")!;
    const scrollIntoView = vi.fn<() => void>();
    heading.scrollIntoView = scrollIntoView as unknown as HTMLElement["scrollIntoView"];
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});

    fireEvent.click(screen.getByRole("link", { name: "Nested" }), { metaKey: true });

    expect(replaceState).not.toHaveBeenCalled();
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(heading.hasAttribute("tabindex")).toBe(false);
    replaceState.mockRestore();
  });

  // コールバック ref は、<nav> が後の render で mount するとき — 例えば
  // entries.length < 2 のため最初の render が null を返したとき — でも listener が
  // 付くために存在する。[] deps の useEffect ではこのケースを取り逃す。
  it("attaches click delegation when the nav mounts after a later render", () => {
    const { rerender } = render(<Toc entries={SINGLE_ENTRY} />);
    expect(screen.queryByRole("navigation")).toBeNull();

    appendSections(ENTRIES);
    rerender(<Toc entries={ENTRIES} />);

    const heading = document.querySelector<HTMLElement>("#nested")!;
    const scrollIntoView = vi.fn<() => void>();
    heading.scrollIntoView = scrollIntoView as unknown as HTMLElement["scrollIntoView"];
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});

    fireEvent.click(screen.getByRole("link", { name: "Nested" }));

    expect(replaceState).toHaveBeenCalledWith(null, "", "#nested");
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start" });
    replaceState.mockRestore();
  });
});
