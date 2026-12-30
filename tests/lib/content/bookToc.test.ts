import { describe, expect, it } from "vitest";
import { hasBookToc } from "@/lib/content/bookToc.ts";

describe("hasBookToc", () => {
  it("「## 目次」見出しを検出する", () => {
    expect(hasBookToc("前文\n\n## 目次\n\n- 第1章 〇〇\n")).toBe(true);
  });

  it("前後の空白や閉じ # を許容する", () => {
    expect(hasBookToc("##   目次  ")).toBe(true);
    expect(hasBookToc("## 目次 ##")).toBe(true);
    expect(hasBookToc("   ## 目次")).toBe(true);
  });

  it("見出しレベル違い・別名の見出しは目次とみなさない", () => {
    expect(hasBookToc("# 目次")).toBe(false);
    expect(hasBookToc("### 目次")).toBe(false);
    expect(hasBookToc("## 目次とメモ")).toBe(false);
    expect(hasBookToc("目次")).toBe(false);
  });

  it("フェンスコードブロック内の「## 目次」は無視する", () => {
    expect(hasBookToc("```markdown\n## 目次\n```\n")).toBe(false);
    expect(hasBookToc("~~~\n## 目次\n~~~\n")).toBe(false);
  });

  it("短い閉じフェンスではコードブロックを閉じない", () => {
    expect(hasBookToc("````\n```\n## 目次\n````\n")).toBe(false);
    expect(hasBookToc("````\n````\n## 目次\n")).toBe(true);
  });

  it("CRLF 改行でも検出する", () => {
    expect(hasBookToc("前文\r\n## 目次\r\n- 第1章\r\n")).toBe(true);
  });
});
