import { describe, expect, it } from "vitest";
import { dsPagePath } from "@/lib/designSystem/paths.ts";

describe("dsPagePath", () => {
  it("index と principles は固定の URL になる", () => {
    expect(dsPagePath("index", "index")).toBe("/ds");
    expect(dsPagePath("principles", "principles")).toBe("/ds/principles");
  });

  it("guidelines と components は slug をそのまま含む", () => {
    expect(dsPagePath("guidelines", "日本語 ガイドライン")).toBe(
      "/ds/guidelines/日本語 ガイドライン",
    );
    expect(dsPagePath("components", "Tooltip")).toBe("/ds/components/Tooltip");
  });
});
