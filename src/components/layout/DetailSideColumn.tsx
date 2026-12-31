import * as stylex from "@stylexjs/stylex";
import type { BacklinkRef, TocEntry } from "@/types/content.ts";
import { space } from "@/styles/tokens.stylex.ts";
import { Toc } from "@/components/content/Toc.tsx";
import { Backlinks } from "@/components/common/Backlinks.tsx";

interface DetailSideColumnProps {
  toc: readonly TocEntry[];
  backlinks: readonly BacklinkRef[];
}

const styles = stylex.create({
  // 目次とバックリンクをまとめて追従させる。目次だけを sticky にすると、
  // スクロール時に後続のバックリンクが目次の背面を通過して重なる。
  root: {
    position: "sticky",
    top: space.s5,
    maxHeight: `calc(100vh - ${space.s7})`,
    display: "flex",
    flexDirection: "column",
    gap: space.s5,
  },
  backlinks: {
    minHeight: 0,
    overflowY: "auto",
  },
});

export function DetailSideColumn({ toc, backlinks }: DetailSideColumnProps) {
  return (
    <div {...stylex.props(styles.root)}>
      <Toc entries={toc} />
      {backlinks.length > 0 ? (
        <div {...stylex.props(styles.backlinks)}>
          <Backlinks links={backlinks} />
        </div>
      ) : null}
    </div>
  );
}
