import type { Blockquote, Link, Paragraph, Root, RootContent, Text } from "mdast";
import { visit } from "unist-util-visit";
import { BuildError } from "@/lib/content/errors.ts";
import { pickContentTitle } from "@/lib/content/title.ts";
import type { ContentIndex } from "@/lib/linkgraph/resolve.ts";
import { resolveLinkTarget } from "@/lib/linkgraph/resolve.ts";
import { contentItemUrl } from "@/lib/linkgraph/url.ts";
import type { ContentType, OutgoingLink } from "@/types/content.ts";
import { isImagePath } from "./image-util.ts";
import { rewriteTextNodes } from "./wiki-link.ts";

const BLOCK_EMBED_RE = /^!\[\[([^\]\n|]+)(?:\|([^\]\n]+))?\]\]$/u;

export interface EmbedContext {
  index: ContentIndex;
  fromFilePath: string;
  fromType: ContentType;
  fromSlug: string;
  outgoing: OutgoingLink[];
  // キーは `${type}/${slug}`。slug は種別をまたいで重複しうる
  parsedBodies: Map<string, Root>;
}

export function applyEmbed(tree: Root, ctx: EmbedContext): void {
  const next: RootContent[] = [];
  for (const node of tree.children) {
    const embed = matchBlockEmbed(node);
    if (embed) {
      next.push(...expandEmbed(embed.target, embed.alias, ctx));
      continue;
    }
    next.push(node);
  }
  tree.children = next;
}

function matchBlockEmbed(node: RootContent): { target: string; alias: string | undefined } | null {
  if (node.type !== "paragraph") return null;
  if (node.children.length !== 1) return null;
  const child = node.children[0];
  if (!child || child.type !== "text") return null;
  const match = BLOCK_EMBED_RE.exec((child as Text).value.trim());
  if (!match) return null;
  return { target: match[1] ?? "", alias: match[2] };
}

function expandEmbed(
  rawTarget: string,
  alias: string | undefined,
  ctx: EmbedContext,
): RootContent[] {
  const target = rawTarget.trim();

  if (isImagePath(target)) {
    return [
      {
        type: "paragraph",
        children: [
          {
            type: "image",
            url: target,
            alt: alias?.trim() ?? "",
            title: null,
          },
        ],
      },
    ];
  }

  const resolved = resolveLinkTarget(ctx.index, {
    fromFilePath: ctx.fromFilePath,
    rawTarget,
  });
  if (!resolved) {
    return [
      {
        type: "paragraph",
        children: [{ type: "text", value: alias?.trim() ?? target }],
      },
    ];
  }

  if (resolved.type === ctx.fromType && resolved.item.slug === ctx.fromSlug) {
    throw new BuildError({
      category: "link-resolution",
      filePath: ctx.fromFilePath,
      message: `Circular embed: "${ctx.fromSlug}" embeds itself.`,
    });
  }

  ctx.outgoing.push({
    type: resolved.type,
    slug: resolved.item.slug,
    raw: rawTarget,
    embedded: true,
  });

  const body = ctx.parsedBodies.get(`${resolved.type}/${resolved.item.slug}`);
  if (!body) {
    return [
      {
        type: "paragraph",
        children: [{ type: "text", value: alias?.trim() ?? target }],
      },
    ];
  }

  const cloned = structuredClone(body) as Root;
  demoteEmbedsToLinks(cloned);
  sanitizeEmbeddedFootnotes(cloned);

  const sourceLink: Link = {
    type: "link",
    url: contentItemUrl(resolved.item),
    title: null,
    children: [
      {
        type: "text",
        value: pickContentTitle(resolved.item),
      },
    ],
  };
  const sourceParagraph: Paragraph = {
    type: "paragraph",
    data: { hProperties: { "data-embed-source": "true" } },
    children: [{ type: "text", value: "Source: " }, sourceLink],
  };

  const wrapped: Blockquote = {
    type: "blockquote",
    data: { hProperties: { "data-embed": "true" } },
    children: [...cloned.children, sourceParagraph] as Blockquote["children"],
  };

  return [wrapped];
}

function demoteEmbedsToLinks(tree: Root): void {
  rewriteTextNodes(tree, (value) => {
    if (!value.includes("![[")) return null;
    return [{ type: "text", value: value.replaceAll("![[", "[[") }];
  });
}

// embed されたサブツリーから脚注の定義と参照を取り除く。脚注の番号付けと末尾の
// FootnoteSection はホストページが所有しており、embed された定義をそのまま残すと
// (a) mdast-util-to-hast がレンダリング後の HTML に重複した
// <section data-footnotes> を自動生成し、(b) embed された `<sup>` リンクが、
// 存在しないか別の定義に属するホストの脚注へジャンプしてしまう。
function sanitizeEmbeddedFootnotes(tree: Root): void {
  tree.children = tree.children.filter((node) => node.type !== "footnoteDefinition");

  visit(tree, "footnoteReference", (node, index, parent) => {
    if (!parent || index === undefined) return;
    const fallback: Text = { type: "text", value: `[^${node.identifier}]` };
    parent.children[index] = fallback;
  });
}
