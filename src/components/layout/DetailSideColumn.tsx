import * as stylex from "@stylexjs/stylex";
import type { BacklinkRef, LinkableContentType, TocEntry } from "@/types/content.ts";
import { space } from "@/styles/tokens.stylex.ts";
import { DetailMeta, hasMeta, type DetailMetaData } from "@/components/content/DetailMeta.tsx";
import { Toc } from "@/components/content/Toc.tsx";
import { Backlinks } from "@/components/common/Backlinks.tsx";

interface DetailSideColumnProps {
  toc: readonly TocEntry[];
  backlinks?: readonly BacklinkRef[];
  // メタ情報は type と meta がそろうときだけ描画する (Design System はどちらも持たない)。
  type?: LinkableContentType;
  meta?: DetailMetaData;
}

const styles = stylex.create({
  // 目次・バックリンク・メタ情報をまとめて追従させる。目次だけを sticky にすると、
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
  // 目次やバックリンクが長いページでも、縮まずに全体を表示する。
  meta: {
    flexShrink: 0,
  },
});

export function DetailSideColumn({ toc, backlinks, type, meta }: DetailSideColumnProps) {
  return (
    <div {...stylex.props(styles.root)}>
      <Toc entries={toc} />
      {backlinks !== undefined && backlinks.length > 0 ? (
        <div {...stylex.props(styles.backlinks)}>
          <Backlinks links={backlinks} />
        </div>
      ) : null}
      {type !== undefined && meta !== undefined && hasMeta(meta) ? (
        <div {...stylex.props(styles.meta)}>
          <DetailMeta type={type} meta={meta} />
        </div>
      ) : null}
    </div>
  );
}
