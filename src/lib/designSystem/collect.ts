import { existsSync } from "node:fs";
import { relative, resolve } from "node:path";
import type { SiteConfigParsed } from "@/lib/config/schema.ts";
import { collectMarkdownFiles } from "@/lib/content/collect.ts";
import { BuildError } from "@/lib/content/errors.ts";
import { parseMarkdownFile } from "@/lib/content/parse.ts";
import { assertUniqueSlugs, deriveSlug } from "@/lib/content/slug.ts";
import { isPublished, validateDsFrontmatter } from "@/lib/content/validate.ts";
import type { ContentItem, DsFrontmatter, DsKind } from "@/types/content.ts";
import { DS_COMPONENTS } from "./components.ts";

export type DsContentItem = ContentItem<DsFrontmatter> & { dsKind: DsKind };

// 置き場所で種類が決まるため、汎用の collectContentItems は使わない。
export async function collectDesignSystem(config: SiteConfigParsed): Promise<DsContentItem[]> {
  const { vaultRoot, designSystem } = config.content;
  const dsDir = resolve(vaultRoot, designSystem.path);
  if (!existsSync(dsDir)) return [];

  const files = await collectMarkdownFiles({ vaultRoot, path: designSystem.path, exclude: [] });
  const items: DsContentItem[] = [];
  for (const absolutePath of files) {
    const parsed = await parseMarkdownFile(absolutePath, vaultRoot);
    const dsKind = classify(relative(dsDir, absolutePath));
    if (dsKind === null) {
      throw new BuildError({
        category: "config",
        filePath: parsed.filePath,
        message: `Design System の Markdown を置けるのは ${designSystem.path}/ 直下の index.md、principles.md、guidelines/*.md、components/*.md だけです`,
      });
    }
    const frontmatter = validateDsFrontmatter(parsed.rawFrontmatter, parsed.filePath);
    if (!isPublished(frontmatter)) continue;

    const slug = deriveSlug(parsed.filePath);
    // 未登録の説明文はどのページにも表示されないため、ファイル名の打ち間違いとして扱う
    if (dsKind === "components" && !DS_COMPONENTS.some((c) => c.slug === slug)) {
      const registered = DS_COMPONENTS.map((c) => c.slug).join(", ");
      throw new BuildError({
        category: "config",
        filePath: parsed.filePath,
        message: `コンポーネント "${slug}" はレジストリにありません。登録済み: ${registered}`,
      });
    }
    items.push({
      type: "ds",
      dsKind,
      slug,
      filePath: parsed.filePath,
      absolutePath: parsed.absolutePath,
      frontmatter,
      body: parsed.body,
    });
  }
  assertUniqueSlugs(items);
  return items;
}

function classify(pathInDsDir: string): DsKind | null {
  if (pathInDsDir === "index.md") return "index";
  if (pathInDsDir === "principles.md") return "principles";
  const [folder, name, ...rest] = pathInDsDir.split("/");
  if (name === undefined || rest.length > 0) return null;
  return folder === "guidelines" || folder === "components" ? folder : null;
}
