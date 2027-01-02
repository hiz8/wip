import { describe, expect, it } from "vitest";
import { isEntryCssAsset } from "../../vite/stylex-plugin-options.ts";

describe("isEntryCssAsset", () => {
  it("クライアントとサーバーのエントリ CSS を選ぶ", () => {
    expect(isEntryCssAsset("assets/index-B2XiVIvt.css")).toBe(true);
    expect(isEntryCssAsset("assets/router-BTZG8Dnz.css")).toBe(true);
    expect(isEntryCssAsset("index.css")).toBe(true);
  });

  it("コード分割で生まれた CSS は選ばない", () => {
    expect(isEntryCssAsset("assets/AppShell-DNvoSkxp.css")).toBe(false);
    expect(isEntryCssAsset("assets/reindex-AAAA1111.css")).toBe(false);
    expect(isEntryCssAsset("assets/router-BTZG8Dnz.js")).toBe(false);
  });
});
