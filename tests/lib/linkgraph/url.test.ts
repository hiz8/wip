import { describe, expect, it } from "vitest";
import { BuildError } from "@/lib/content/errors.ts";
import { contentItemUrl } from "@/lib/linkgraph/url.ts";
import type { ContentItem } from "@/types/content.ts";

function item(overrides: Partial<ContentItem>): ContentItem {
  return {
    type: "notes",
    slug: "foo",
    filePath: "foo.md",
    absolutePath: "/vault/foo.md",
    frontmatter: {},
    body: "",
    ...overrides,
  };
}

describe("contentItemUrl", () => {
  it("ds 以外は /種別/slug になる", () => {
    expect(contentItemUrl(item({ type: "books", slug: "9784873119045" }))).toBe(
      "/books/9784873119045",
    );
  });

  it("ds は dsKind に応じた URL になる", () => {
    expect(contentItemUrl(item({ type: "ds", dsKind: "principles", slug: "principles" }))).toBe(
      "/ds/principles",
    );
  });

  it("dsKind のない ds は BuildError", () => {
    expect(() => contentItemUrl(item({ type: "ds" }))).toThrow(BuildError);
  });
});
