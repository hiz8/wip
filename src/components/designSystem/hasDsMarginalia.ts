import type { DsPageDto } from "@/server/designSystem.ts";

/** 本文に脚注か Callout があり、DetailLayout のガターが要るか。 */
export function hasDsMarginalia(page: DsPageDto | null): boolean {
  return page !== null && (page.callouts.length > 0 || page.footnotes.length > 0);
}
