import { describe, expect, it, vi } from "vitest";
import { collectBooks } from "@/lib/content/index.ts";
import { makeConfig } from "../../helpers/makeConfig.ts";

describe("collectBooks", () => {
  it("Books 配下の全エントリを収集する (slug = ISBN)", async () => {
    const items = await collectBooks(makeConfig("vault"));
    const slugs = items.map((i) => i.slug).toSorted();

    expect(slugs).toEqual(["9784000000000", "9784000000001", "9784873119045"]);
  });

  it("ContentItem の type は books", async () => {
    const items = await collectBooks(makeConfig("vault"));
    expect(items.every((i) => i.type === "books")).toBe(true);
  });

  it("aliases / authors / pubYear / publisher が保持される", async () => {
    const items = await collectBooks(makeConfig("vault"));
    const refactoring = items.find((i) => i.slug === "9784873119045");
    expect(refactoring?.frontmatter.aliases).toEqual(["リファクタリング"]);
    expect(refactoring?.frontmatter.authors).toEqual(["Martin Fowler"]);
    expect(refactoring?.frontmatter.pubYear).toBe(2019);
    expect(refactoring?.frontmatter.publisher).toBe("O'Reilly");
  });

  it("「## 目次」を持たない書籍だけを警告する", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      await collectBooks(makeConfig("vault"));
      const messages = warn.mock.calls.map((args) => String(args[0]));
      expect(messages.some((m) => m.includes("9784000000000.md"))).toBe(true);
      expect(messages.some((m) => m.includes("9784000000001.md"))).toBe(true);
      expect(messages.some((m) => m.includes("9784873119045.md"))).toBe(false);
    } finally {
      warn.mockRestore();
    }
  });
});
