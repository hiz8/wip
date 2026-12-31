import { describe, expect, it } from "vitest";
import { hasMeta } from "@/components/content/DetailMeta.tsx";

describe("hasMeta", () => {
  it("表示する項目が 1 つでもあれば true を返す", () => {
    expect(hasMeta({ tags: ["react"] })).toBe(true);
    expect(hasMeta({ tags: [], aliases: ["AX Tree"] })).toBe(true);
    expect(hasMeta({ tags: [], updated: "2026-12-20T09:00:00+09:00" })).toBe(true);
  });

  it("タグも別名も日付もなければ false を返す", () => {
    expect(hasMeta({ tags: [] })).toBe(false);
    expect(hasMeta({ tags: [], aliases: [] })).toBe(false);
  });
});
