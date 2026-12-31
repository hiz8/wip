import * as stylex from "@stylexjs/stylex";
import type { TocEntry } from "@/types/content.ts";
import { colors, radius, space, typography } from "@/styles/tokens.stylex.ts";
import { Toc, hasToc } from "./Toc.tsx";

interface TocDisclosureProps {
  entries: readonly TocEntry[];
}

const styles = stylex.create({
  root: {
    marginBottom: space.s5,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderSubtle,
    borderRadius: radius.md,
  },
  summary: {
    paddingBlock: space.s2,
    paddingInline: space.s4,
    fontSize: typography.fontSizeSm,
    fontWeight: typography.weightSemibold,
    color: colors.textSecondary,
    cursor: "pointer",
  },
  body: {
    paddingInline: space.s4,
    paddingBlockEnd: space.s4,
  },
});

/** 目次を本文の右に置けない幅で、本文の上に折りたたんで表示する目次。 */
export function TocDisclosure({ entries }: TocDisclosureProps) {
  if (!hasToc(entries)) return null;
  return (
    <details {...stylex.props(styles.root)}>
      <summary {...stylex.props(styles.summary)}>Contents</summary>
      <div {...stylex.props(styles.body)}>
        <Toc entries={entries} variant="inline" />
      </div>
    </details>
  );
}
