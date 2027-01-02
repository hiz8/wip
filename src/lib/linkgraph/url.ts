import { BuildError } from "@/lib/content/errors.ts";
import { dsPagePath } from "@/lib/designSystem/paths.ts";
import type { ContentItem } from "@/types/content.ts";

export function contentItemUrl(item: ContentItem): string {
  if (item.type !== "ds") return `/${item.type}/${item.slug}`;
  if (item.dsKind === undefined) {
    throw new BuildError({
      category: "config",
      filePath: item.filePath,
      message: `Design System のページ "${item.slug}" に dsKind がなく、URL を組み立てられません`,
    });
  }
  return dsPagePath(item.dsKind, item.slug);
}
