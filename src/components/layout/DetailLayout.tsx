import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { space, typography } from "@/styles/tokens.stylex.ts";

interface DetailLayoutProps {
  children: ReactNode;
  hasMarginalia: boolean;
  /** 本文の上に置くヘッダー。side の上端を本文の始まりに揃えるため children と分ける。 */
  header?: ReactNode | undefined;
  /** 本文 (marginalia がある場合は右ガター) の右に並べる目次・バックリンク列。>=1280px で表示する。 */
  side?: ReactNode | undefined;
}

// ブレイクポイントを同一ファイル内のフラットな文字列 const にしている理由は
// AppShell.tsx を参照 (defineConsts のファイルまたぎ参照は
// `enableMediaQueryOrder` をバイパスする)。
const BP_DESKTOP = "@media (min-width: 1024px)";
const BP_DESKTOP_WIDE = "@media (min-width: 1280px)";
// side 列と左右両ガターを、本文 44rem を縮めずに並べられる幅。
// ナビ 60px + ツリー 16rem + main の余白 4rem + 列の合計 1368px = 1748px から決めた。
const BP_DESKTOP_FULL = "@media (min-width: 1760px)";
// 次の段と重ならない範囲版。min-width だけを段々に並べると StyleX が上限を
// `1279.99px` のように補うが、Chromium は 1/64px 未満の差を無視するため、ちょうど
// 1280px で両方の段が一致して列とエリアが食い違う。差が十分な .98 を明示する。
const BP_DESKTOP_ONLY = "@media (min-width: 1024px) and (max-width: 1279.98px)";
const BP_DESKTOP_WIDE_ONLY = "@media (min-width: 1280px) and (max-width: 1759.98px)";

// 全トラックをひとまとまりで中央寄せし、広い viewport でも本文・marginalia・
// side 列の間隔を一定に保つ。
const styles = stylex.create({
  wrapper: {
    display: "grid",
    justifyContent: "center",
    columnGap: space.s5,
  },
  // marginalia がないページ: ガターを確保せず、本文だけ (side があれば本文のすぐ右に side)。
  wrapperSingle: {
    gridTemplateColumns: "minmax(0, 44rem)",
    gridTemplateAreas: '"header" "main"',
  },
  wrapperSingleWithSide: {
    columnGap: space.s7,
    gridTemplateColumns: {
      default: "minmax(0, 44rem)",
      [BP_DESKTOP_WIDE]: "minmax(0, 44rem) 13rem",
    },
    gridTemplateAreas: {
      default: '"header" "main"',
      [BP_DESKTOP_WIDE]: '"header ." "main side"',
    },
  },
  // marginalia がある場合: 44rem の main 列の脇に 12rem のガターを確保し、
  // 負マージンの float が予測通りに着地するようにする。>=1024px で右ガター、
  // >=1280px で左右両方のガター。
  wrapperWithMarginalia: {
    gridTemplateColumns: {
      default: "minmax(0, 44rem)",
      [BP_DESKTOP_ONLY]: "minmax(0, 44rem) 12rem",
      [BP_DESKTOP_WIDE]: "12rem minmax(0, 44rem) 12rem",
    },
    gridTemplateAreas: {
      default: '"header" "main"',
      [BP_DESKTOP_ONLY]: '"header ." "main right-margin"',
      [BP_DESKTOP_WIDE]: '". header ." "left-margin main right-margin"',
    },
  },
  // side 列もある場合は、本文幅を優先して左ガターを >=1760px まで遅らせる。
  // content.css の左 float も `data-detail-side` を見て同じ幅で切り替わる。
  wrapperWithMarginaliaAndSide: {
    gridTemplateColumns: {
      default: "minmax(0, 44rem)",
      [BP_DESKTOP_ONLY]: "minmax(0, 44rem) 12rem",
      [BP_DESKTOP_WIDE_ONLY]: "minmax(0, 44rem) 12rem 13rem",
      [BP_DESKTOP_FULL]: "12rem minmax(0, 44rem) 12rem 13rem",
    },
    gridTemplateAreas: {
      default: '"header" "main"',
      [BP_DESKTOP_ONLY]: '"header ." "main right-margin"',
      [BP_DESKTOP_WIDE_ONLY]: '"header . ." "main right-margin side"',
      [BP_DESKTOP_FULL]: '". header . ." "left-margin main right-margin side"',
    },
  },
  // 確保用のガターセル。marginalia コンテンツはここには mount されない:
  // callout と footnote の aside は main 列の HTML 内に存在し、負マージンの
  // float でこれらのセルへ逃げ出す。空の div は、float が着地する物理的な
  // スペースを grid が依然として割り当てるために存在する。
  leftMargin: {
    gridRowStart: "left-margin",
    gridRowEnd: "left-margin",
    gridColumnStart: "left-margin",
    gridColumnEnd: "left-margin",
    display: { default: "none", [BP_DESKTOP_WIDE]: "block" },
  },
  leftMarginWithSide: {
    display: { default: "none", [BP_DESKTOP_FULL]: "block" },
  },
  rightMargin: {
    gridRowStart: "right-margin",
    gridRowEnd: "right-margin",
    gridColumnStart: "right-margin",
    gridColumnEnd: "right-margin",
    display: { default: "none", [BP_DESKTOP]: "block" },
  },
  column: {
    minWidth: 0,
    fontSize: typography.fontSizeMd,
    lineHeight: typography.lineHeightRelaxed,
  },
  header: {
    gridRowStart: "header",
    gridRowEnd: "header",
    gridColumnStart: "header",
    gridColumnEnd: "header",
  },
  main: {
    gridRowStart: "main",
    gridRowEnd: "main",
    gridColumnStart: "main",
    gridColumnEnd: "main",
  },
  side: {
    gridRowStart: "side",
    gridRowEnd: "side",
    gridColumnStart: "side",
    gridColumnEnd: "side",
    minWidth: 0,
    display: { default: "none", [BP_DESKTOP_WIDE]: "block" },
  },
});

export function DetailLayout({ children, hasMarginalia, header, side }: DetailLayoutProps) {
  const hasSide = side !== undefined;
  const single = hasSide ? styles.wrapperSingleWithSide : styles.wrapperSingle;
  const withMarginalia = hasSide
    ? styles.wrapperWithMarginaliaAndSide
    : styles.wrapperWithMarginalia;
  return (
    <div
      {...stylex.props(styles.wrapper, hasMarginalia ? withMarginalia : single)}
      data-detail-side={hasSide ? "" : undefined}
    >
      {header === undefined ? null : (
        <div {...stylex.props(styles.column, styles.header)}>{header}</div>
      )}
      {hasMarginalia ? (
        <div
          {...stylex.props(styles.leftMargin, hasSide && styles.leftMarginWithSide)}
          aria-hidden="true"
        />
      ) : null}
      <div {...stylex.props(styles.column, styles.main)}>{children}</div>
      {hasMarginalia ? <div {...stylex.props(styles.rightMargin)} aria-hidden="true" /> : null}
      {hasSide ? <aside {...stylex.props(styles.side)}>{side}</aside> : null}
    </div>
  );
}
