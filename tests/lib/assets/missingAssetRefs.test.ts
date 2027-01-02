import { describe, expect, it } from "vitest";
import { findMissingAssetRefs } from "@/lib/assets/missingAssetRefs.ts";

const existing = new Set(["index-AAAA1111.css", "index-BBBB2222.js"]);

describe("findMissingAssetRefs", () => {
  it("href / src が指す /assets/ のファイルのうち、存在しないものを返す", () => {
    const html =
      '<link rel="stylesheet" href="/assets/index-AAAA1111.css"/>' +
      '<link rel="stylesheet" href="/assets/AppShell-CCCC3333.css" data-precedence="default"/>' +
      '<script type="module" src="/assets/index-BBBB2222.js"></script>' +
      '<link rel="modulepreload" href="/assets/gone-DDDD4444.js"/>';
    expect(findMissingAssetRefs(html, existing)).toEqual([
      "AppShell-CCCC3333.css",
      "gone-DDDD4444.js",
    ]);
  });

  it("同じファイルへの参照が複数あっても 1 回だけ返す", () => {
    const html = '<link href="/assets/x.css"/><link href="/assets/x.css"/>';
    expect(findMissingAssetRefs(html, existing)).toEqual(["x.css"]);
  });

  it("すべて存在すれば空配列を返す", () => {
    expect(findMissingAssetRefs('<link href="/assets/index-AAAA1111.css"/>', existing)).toEqual([]);
  });

  it("本文中の文字列や /assets/ 以外のパスは対象にしない", () => {
    const html =
      '<p>/assets/not-a-ref.css</p><img src="/images/a.png"/><a href="/notes/assets/x.css">x</a>';
    expect(findMissingAssetRefs(html, existing)).toEqual([]);
  });
});
