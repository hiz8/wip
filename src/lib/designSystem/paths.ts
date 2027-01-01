import type { DsKind } from "@/types/content.ts";

// index と principles は 1 ページずつのため、slug を URL に含めない
export function dsPagePath(kind: DsKind, slug: string): string {
  if (kind === "index") return "/ds";
  if (kind === "principles") return "/ds/principles";
  return `/ds/${kind}/${slug}`;
}
