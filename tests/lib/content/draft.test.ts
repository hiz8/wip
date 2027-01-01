import { describe, expect, it } from "vitest";
import {
  collectNotes,
  validateBlogFrontmatter,
  validateBooksFrontmatter,
  validateGlossaryFrontmatter,
  validateNotesFrontmatter,
} from "@/lib/content/index.ts";
import { BuildError } from "@/lib/content/errors.ts";
import { makeConfig } from "../../helpers/makeConfig.ts";

const date = "2025-01-01";

const validators = [
  {
    type: "Notes",
    validate: validateNotesFrontmatter,
    base: { created: date, updated: date },
    path: "note.md",
  },
  {
    type: "Glossary",
    validate: validateGlossaryFrontmatter,
    base: {},
    path: "Glossary/term.md",
  },
  {
    type: "Books",
    validate: validateBooksFrontmatter,
    base: { aliases: ["書名"], authors: ["著者"] },
    path: "Books/9784000000000.md",
  },
  {
    type: "Blog",
    validate: validateBlogFrontmatter,
    base: { tags: ["react"], updated: date },
    path: "Blog/2025-12-11 0930.md",
  },
];

describe.each(validators)("$type の draft チェックボックス", ({ validate, base, path }) => {
  it("draft: true は非公開になる", () => {
    expect(validate({ ...base, draft: true }, path).status).toBe("draft");
  });

  it("draft: false は公開になる", () => {
    expect(validate({ ...base, draft: false }, path).status).toBe("published");
  });

  // 意図しない公開を防ぐため、真偽値と断定できない値は公開扱いにせずエラーにする
  it.each([
    ["値なし", { draft: null }],
    ["文字列", { draft: "true" }],
    ["status との併記", { draft: false, status: "draft" }],
  ])("%s はビルドエラー", (_label, extra) => {
    try {
      validate({ ...base, ...extra }, path);
      expect.unreachable("expected to throw");
    } catch (err) {
      expect(err).toBeInstanceOf(BuildError);
      expect(err).toMatchObject({
        category: "invalid-frontmatter",
        field: "draft",
        filePath: path,
      });
    }
  });
});

describe("collectNotes", () => {
  it("draft: true のノートを除外する", async () => {
    const slugs = (await collectNotes(makeConfig("vault"))).map((item) => item.slug);
    expect(slugs).not.toContain("draft-checkbox");
  });
});
