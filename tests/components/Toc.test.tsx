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

const LONG_ENTRIES: readonly TocEntry[] = [
  { depth: 2, text: "A", id: "a" },
  { depth: 2, text: "A2", id: "a2" },
  { depth: 2, text: "B", id: "b" },
  { depth: 3, text: "B1", id: "b1" },
  { depth: 3, text: "B2", id: "b2" },
  { depth: 2, text: "C", id: "c" },
];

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

  function renderScrollable(entries: readonly TocEntry[]) {
    const byId = appendSections(entries);
    const { container } = render(<Toc entries={entries} />);
    const nav = container.querySelector("nav")!;
    const scrollTo = vi.fn<() => void>();
    const scrollBy = vi.fn<() => void>();
    nav.scrollTo = scrollTo as unknown as Element["scrollTo"];
    nav.scrollBy = scrollBy as unknown as Element["scrollBy"];
    Object.defineProperty(nav, "scrollHeight", { value: 500 });
    stubRect(nav, { top: 0, bottom: 100 });
    // どの項目を対象にしたかを delta で区別できるよう、位置を index ごとにずらす。
    entries.forEach((entry, i) => {
      const link = nav.querySelector(`[data-toc-id="${entry.id}"]`)!;
      stubRect(link, { top: 100 + i * 50, bottom: 150 + i * 50 });
    });
    const setVisible = (ids: readonly string[], isIntersecting = true) => {
      act(() => {
        instances[0]!.fire(
          ids.map((id) => ({
            target: byId.get(id)!,
            isIntersecting,
            boundingClientRect: { top: 0 },
          })),
        );
      });
    };
    return { scrollTo, scrollBy, setVisible };
  }

  describe("目次自身のスクロール追従", () => {
    it("親の h2 も active なとき、配下の最初の active な h3 に合わせる", () => {
      const { scrollBy, setVisible } = renderScrollable(LONG_ENTRIES);
      setVisible(["b", "b2"]);
      expect(scrollBy.mock.calls).toEqual([[{ top: 250 }]]);
    });

    it("後続の h2 の h3 より、先に active な h2 を優先する", () => {
      const { scrollBy, setVisible } = renderScrollable(LONG_ENTRIES);
      setVisible(["a2", "b", "b1"]);
      expect(scrollBy.mock.calls).toEqual([[{ top: 100 }]]);
    });

    it("先頭の項目が見えたら先頭まで戻す", () => {
      const { scrollTo, scrollBy, setVisible } = renderScrollable(LONG_ENTRIES);
      setVisible(["b"]);
      scrollTo.mockClear();
      scrollBy.mockClear();
      setVisible(["a"]);
      expect(scrollTo.mock.calls).toEqual([[{ top: 0 }]]);
      expect(scrollBy).not.toHaveBeenCalled();
    });

    it("最初の見出しより上へ戻ったら先頭まで戻す", () => {
      const { scrollTo, setVisible } = renderScrollable(LONG_ENTRIES);
      setVisible(["b"]);
      scrollTo.mockClear();
      setVisible(["b"], false);
      expect(scrollTo.mock.calls).toEqual([[{ top: 0 }]]);
    });

    it("最上位の active が変わらなくても、最後の項目が見えたら末尾まで動かす", () => {
      const { scrollTo, setVisible } = renderScrollable(LONG_ENTRIES);
      setVisible(["b", "b2"]);
      scrollTo.mockClear();
      setVisible(["c"]);
      expect(scrollTo.mock.calls).toEqual([[{ top: 500 }]]);
    });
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
