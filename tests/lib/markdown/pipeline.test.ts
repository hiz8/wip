import { describe, expect, it } from "vitest";
import { collectNotes } from "@/lib/content/index.ts";
import { renderNotes } from "@/lib/markdown/index.ts";
import { renderContentDrafts } from "@/lib/markdown/pipeline.ts";
import { buildContentIndex, type ContentIndex } from "@/lib/linkgraph/resolve.ts";
import { BuildError } from "@/lib/content/errors.ts";
import type { ContentItem, DsKind } from "@/types/content.ts";
import { makeConfig } from "../../helpers/makeConfig.ts";

describe("renderNotes (integration)", () => {
  it("collectNotes → renderNotes でフィクスチャをすべてレンダリングできる", async () => {
    const items = await collectNotes(makeConfig("vault-markdown"));
    const rendered = await renderNotes(items, makeConfig("vault-markdown"));
    expect(rendered.length).toBe(items.length);
    expect(rendered.every((r) => typeof r.html === "string" && r.html.length > 0)).toBe(true);
  }, 30_000);

  it("link-source: outgoingLinks と html を確定する", async () => {
    const items = await collectNotes(makeConfig("vault-markdown"));
    const rendered = await renderNotes(items, makeConfig("vault-markdown"));

    const source = rendered.find((r) => r.slug === "link-source");
    expect(source).toBeDefined();
    expect(source!.html).toContain('href="/notes/link-target"');
    expect(source!.outgoingLinks.map((o) => o.slug).toSorted()).toEqual([
      "link-target",
      "link-target",
      "link-target",
    ]);
    expect(source!.html).toContain("ghost-note");
    expect(source!.html).not.toContain('href="/notes/ghost-note"');
  }, 30_000);

  it("link-target にはバックリンクが付与される", async () => {
    const items = await collectNotes(makeConfig("vault-markdown"));
    const rendered = await renderNotes(items, makeConfig("vault-markdown"));

    const target = rendered.find((r) => r.slug === "link-target");
    expect(target?.incomingLinks.length).toBe(1);
    expect(target?.incomingLinks[0]?.slug).toBe("link-source");
  }, 30_000);

  it("embed-host は embed-target の本文を展開する", async () => {
    const items = await collectNotes(makeConfig("vault-markdown"));
    const rendered = await renderNotes(items, makeConfig("vault-markdown"));

    const host = rendered.find((r) => r.slug === "embed-host");
    expect(host?.html).toContain("これは埋め込まれる側");
    // 孫の embed はリンクになる
    expect(host?.html).toContain('href="/notes/embed-grandchild"');
  }, 30_000);

  it("callouts が抽出される", async () => {
    const items = await collectNotes(makeConfig("vault-markdown"));
    const rendered = await renderNotes(items, makeConfig("vault-markdown"));

    const cs = rendered.find((r) => r.slug === "callouts");
    const kinds = cs?.callouts.map((c) => c.kind);
    expect(kinds).toEqual(["note", "quote", "tip", "info", "warning", "note"]);
    expect(cs?.html).not.toContain("このメモは公開されない");
  }, 30_000);

  it("footnotes が抽出され、参照位置の paragraph 直後に block aside が挿入される", async () => {
    const items = await collectNotes(makeConfig("vault-markdown"));
    const rendered = await renderNotes(items, makeConfig("vault-markdown"));

    const fs = rendered.find((r) => r.slug === "footnotes");
    expect(fs?.footnotes.length).toBe(2);
    expect(fs?.html).toContain('<aside class="footnote-aside"');
    expect(fs?.html).toContain('id="user-content-fn-aside-1"');
    expect(fs?.html).toContain("ひとつめの脚注");
    expect(fs?.html).toMatch(/data-side="(left|right)"/u);
  }, 30_000);

  it("toc は H2/H3 のみ", async () => {
    const items = await collectNotes(makeConfig("vault-markdown"));
    const rendered = await renderNotes(items, makeConfig("vault-markdown"));

    const t = rendered.find((r) => r.slug === "toc");
    expect(t?.toc.map((e) => `${e.depth}:${e.text}`)).toEqual([
      "2:Section A",
      "2:Section B",
      "3:Subsection B1",
      "2:Section C",
    ]);
  }, 30_000);

  it("コードブロックは Shiki でハイライトされる", async () => {
    const items = await collectNotes(makeConfig("vault-markdown"));
    const rendered = await renderNotes(items, makeConfig("vault-markdown"));

    const c = rendered.find((r) => r.slug === "code");
    expect(c?.html).toContain("shiki");
  }, 30_000);

  it("画像参照を images に集める", async () => {
    const items = await collectNotes(makeConfig("vault-markdown"));
    const rendered = await renderNotes(items, makeConfig("vault-markdown"));

    const i = rendered.find((r) => r.slug === "images");
    expect(i?.images.map((x) => x.rawPath).toSorted()).toEqual([
      "assets/embedded.png",
      "assets/picture.jpg",
    ]);
  }, 30_000);

  it("自己 Embed は BuildError", async () => {
    const items = await collectNotes(makeConfig("vault-markdown-self-embed"));
    await expect(
      renderNotes(items, makeConfig("vault-markdown-self-embed")),
    ).rejects.toBeInstanceOf(BuildError);
  }, 30_000);
});

describe("renderContentDrafts (Design System)", () => {
  const config = makeConfig("vault-markdown");

  function noteItem(slug: string, body = ""): ContentItem {
    return {
      type: "notes",
      slug,
      filePath: `${slug}.md`,
      absolutePath: `${config.content.vaultRoot}/${slug}.md`,
      frontmatter: {},
      body,
    };
  }

  function dsItem(slug: string, dsKind: DsKind, body = ""): ContentItem {
    const filePath = `DesignSystem/${dsKind}/${slug}.md`;
    return {
      type: "ds",
      dsKind,
      slug,
      filePath,
      absolutePath: `${config.content.vaultRoot}/${filePath}`,
      frontmatter: {},
      body,
    };
  }

  function fixture(bodies: Partial<Record<"noteA" | "g1" | "same" | "principles", string>>) {
    const notes = [noteItem("note-a", bodies.noteA), noteItem("same", "NOTE-SAME-BODY")];
    const ds = [
      dsItem("g1", "guidelines", bodies.g1),
      dsItem("same", "guidelines", bodies.same ?? "DS-SAME-BODY"),
      dsItem("principles", "principles", bodies.principles),
    ];
    return {
      notes,
      ds,
      notesIndex: buildContentIndex(notes),
      dsIndex: buildContentIndex([...notes, ...ds]),
    };
  }

  function render(items: ContentItem[], index: ContentIndex) {
    return renderContentDrafts({ items, config, index, pickTitle: () => "" });
  }

  it("ds 本文からは Notes と ds の両方へリンクできる", async () => {
    const { ds, dsIndex } = fixture({ g1: "[[note-a]] [[principles]] [[DesignSystem/same]]" });
    const [g1] = await render(ds, dsIndex);
    expect(g1!.html).toContain('href="/notes/note-a"');
    expect(g1!.html).toContain('href="/ds/principles"');
    expect(g1!.html).toContain('href="/ds/guidelines/same"');
    expect(g1!.dsKind).toBe("guidelines");
  }, 30_000);

  it("ds 本文から同名の Note と衝突する名前を接頭辞なしで指すとエラー", async () => {
    const { ds, dsIndex } = fixture({ g1: "[[same]]" });
    await expect(render(ds, dsIndex)).rejects.toThrow(BuildError);
  }, 30_000);

  it("Notes 本文から ds ページへの wiki-link はテキストになり、同名 Note は従来どおり解決される", async () => {
    const { notes, notesIndex } = fixture({ noteA: "[[g1]] [[same]]" });
    const [noteA] = await render(notes, notesIndex);
    expect(noteA!.html).not.toContain("/ds/");
    expect(noteA!.html).toContain("g1");
    expect(noteA!.html).toContain('href="/notes/same"');
    expect("dsKind" in noteA!).toBe(false);
  }, 30_000);

  it("索引にない (非公開の) ds ページへのリンクはテキストになる", async () => {
    const { ds, dsIndex } = fixture({ g1: "[[ds-draft]]" });
    const [g1] = await render(ds, dsIndex);
    expect(g1!.html).toContain("ds-draft");
    expect(g1!.html).not.toContain("<a ");
  }, 30_000);

  it("種別をまたぐ Embed は、同じ slug の ds ページがあっても本文を展開せずテキストになる", async () => {
    const { ds, dsIndex } = fixture({ g1: "![[Notes/same]]" });
    const [g1] = await render(ds, dsIndex);
    expect(g1!.html).toBe("<p>Notes/same</p>");
  }, 30_000);

  it("同じ slug の Note と ds ページがあっても、Embed は解決先の種別の本文だけを使う", async () => {
    const { notes, ds, dsIndex } = fixture({ g1: "![[Notes/same]]", same: "![[Notes/same]]" });
    // 本番は種別を混ぜた items を渡さない。本文のキーが種別込みであることを見るために混ぜる
    // ds 側の same が Note の same を Embed しても自己 Embed にはならない
    const drafts = await render([...notes, ...ds], dsIndex);
    const g1 = drafts.find((d) => d.slug === "g1")!;
    expect(g1.html).toContain("NOTE-SAME-BODY");
    expect(g1.html).toContain('href="/notes/same"');
    expect(g1.html).not.toContain("/ds/guidelines/same");
  }, 30_000);

  it("ds 同士の Embed は本文を展開し、Source リンクは ds の URL になる", async () => {
    const { ds, dsIndex } = fixture({ g1: "![[principles]]", principles: "PRINCIPLES-BODY" });
    const [g1] = await render(ds, dsIndex);
    expect(g1!.html).toContain("PRINCIPLES-BODY");
    expect(g1!.html).toContain('href="/ds/principles"');
  }, 30_000);
});
