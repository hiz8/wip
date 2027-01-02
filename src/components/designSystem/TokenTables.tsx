import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import type { StyleXStyles } from "@stylexjs/stylex";
import {
  DS_COLOR_TOKENS,
  DS_RADIUS_TOKENS,
  DS_SHADOW_TOKENS,
  DS_SPACE_TOKENS,
  DS_TYPOGRAPHY_TOKENS,
  type DsScaleToken,
} from "@/lib/designSystem/tokens.ts";
import { ColorSwatch } from "./ColorSwatch.tsx";
import { colors, space, typography } from "@/styles/tokens.stylex.ts";

export const TOKEN_SECTIONS = [
  { id: "colors", title: "Colors" },
  { id: "space", title: "Space" },
  { id: "radius", title: "Radius" },
  { id: "typography", title: "Typography" },
  { id: "shadow", title: "Shadow" },
] as const;

const [COLORS, SPACE, RADIUS, TYPOGRAPHY, SHADOW] = TOKEN_SECTIONS;

const SAMPLE_TEXT = "あのイーハトーヴォ Aa 123";

const styles = stylex.create({
  root: {
    display: "flex",
    flexDirection: "column",
    gap: space.s7,
  },
  // content.css の [data-content-body] h2 と同じ見た目にする。1.4rem と 1.3 に当たるトークンはない。
  heading: {
    marginBottom: space.s4,
    scrollMarginTop: space.s5,
    fontFamily: typography.fontBrand,
    fontSize: "1.4rem",
    fontWeight: typography.weightBold,
    lineHeight: 1.3,
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: typography.fontSizeXs,
    lineHeight: typography.lineHeightNormal,
  },
  cell: {
    paddingBlock: space.s2,
    paddingInline: space.s1,
    textAlign: "start",
    verticalAlign: "middle",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: colors.borderSubtle,
  },
  columnHeading: {
    fontWeight: typography.weightSemibold,
    color: colors.textMuted,
  },
  rowHeading: {
    fontWeight: typography.weightMedium,
  },
  swatchColumn: {
    width: "3.5rem",
  },
  // break-word は表の最小幅を縮めないため、狭い画面で表が本文幅からはみ出す。
  code: {
    fontFamily: typography.fontMono,
    overflowWrap: "anywhere",
  },
  swatches: {
    display: "flex",
    gap: space.s1,
  },
  list: {
    listStyle: "none",
    margin: 0,
    padding: 0,
  },
  item: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: space.s2,
    paddingBlock: space.s3,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: colors.borderSubtle,
  },
  label: {
    display: "flex",
    flexWrap: "wrap",
    columnGap: space.s4,
    maxWidth: "100%",
    fontSize: typography.fontSizeXs,
    lineHeight: typography.lineHeightNormal,
  },
  name: {
    fontWeight: typography.weightMedium,
  },
  value: {
    minWidth: 0,
    color: colors.textMuted,
  },
  bar: {
    height: "0.75rem",
    backgroundColor: colors.accent,
  },
  box: {
    width: "6rem",
    height: "3rem",
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderStrong,
  },
  // 正方形でないと radius.circle が楕円になる。
  squareBox: {
    width: "3rem",
  },
  // 影が隣の行の罫線に重ならないよう余白を取る。
  shadowBox: {
    marginBlock: space.s3,
    marginInline: space.s3,
    backgroundColor: colors.bgSurface,
    borderColor: colors.borderSubtle,
  },
  // fontSize4xl の見本は本文幅より長いため、折り返せるようにする。
  text: {
    maxWidth: "100%",
    overflowWrap: "anywhere",
  },
  width: (value: string) => ({ width: value }),
  rounded: (value: string) => ({ borderRadius: value }),
  shadowed: (value: string) => ({ boxShadow: value }),
  fontFamily: (value: string) => ({ fontFamily: value }),
  fontSize: (value: string) => ({ fontSize: value }),
  lineHeight: (value: string) => ({ lineHeight: value }),
  fontWeight: (value: string) => ({ fontWeight: value }),
});

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section data-heading-id={id}>
      <h2 id={id} {...stylex.props(styles.heading)}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function ColorTable() {
  return (
    <table {...stylex.props(styles.table)}>
      <thead>
        <tr>
          <th scope="col" {...stylex.props(styles.cell, styles.columnHeading, styles.swatchColumn)}>
            見本
          </th>
          <th scope="col" {...stylex.props(styles.cell, styles.columnHeading)}>
            トークン
          </th>
          <th scope="col" {...stylex.props(styles.cell, styles.columnHeading)}>
            Light
          </th>
          <th scope="col" {...stylex.props(styles.cell, styles.columnHeading)}>
            Dark
          </th>
        </tr>
      </thead>
      <tbody>
        {DS_COLOR_TOKENS.map(({ name, light, dark }) => (
          <tr key={name}>
            <td {...stylex.props(styles.cell)}>
              <span {...stylex.props(styles.swatches)}>
                <ColorSwatch name={name} value={light} theme="light" />
                <ColorSwatch name={name} value={dark} theme="dark" />
              </span>
            </td>
            <th scope="row" {...stylex.props(styles.cell, styles.rowHeading, styles.code)}>
              {name}
            </th>
            <td {...stylex.props(styles.cell, styles.code)}>{light}</td>
            <td {...stylex.props(styles.cell, styles.code)}>{dark}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ScaleList({
  tokens,
  renderSample,
}: {
  tokens: readonly DsScaleToken[];
  renderSample: (token: DsScaleToken) => ReactNode;
}) {
  return (
    <ul {...stylex.props(styles.list)}>
      {tokens.map((token) => (
        <li key={token.name} {...stylex.props(styles.item)}>
          <div {...stylex.props(styles.label)}>
            <span {...stylex.props(styles.code, styles.name)}>{token.name}</span>
            <span {...stylex.props(styles.code, styles.value)}>{token.value}</span>
          </div>
          {renderSample(token)}
        </li>
      ))}
    </ul>
  );
}

function boxSample(style: StyleXStyles) {
  return <div aria-hidden="true" {...stylex.props(styles.box, style)} />;
}

const spaceSample = ({ value }: DsScaleToken) => (
  <div aria-hidden="true" {...stylex.props(styles.bar, styles.width(value))} />
);

const radiusSample = ({ value }: DsScaleToken) =>
  boxSample([styles.squareBox, styles.rounded(value)]);

const shadowSample = ({ value }: DsScaleToken) =>
  boxSample([styles.shadowBox, styles.shadowed(value)]);

// 種類はトークン名の接頭辞で決まる。"fontSize" は "font" より先に判定する。
function typographyStyle({ name, value }: DsScaleToken): StyleXStyles | null {
  if (name.startsWith("fontSize")) return styles.fontSize(value);
  if (name.startsWith("font")) return styles.fontFamily(value);
  if (name.startsWith("lineHeight")) return styles.lineHeight(value);
  if (name.startsWith("weight")) return styles.fontWeight(value);
  return null;
}

function typographySample(token: DsScaleToken) {
  const style = typographyStyle(token);
  if (style === null) return null;
  return (
    <p aria-hidden="true" data-pagefind-ignore {...stylex.props(styles.text, style)}>
      {SAMPLE_TEXT}
      {/* 行間は 2 行以上ないと見比べられない。 */}
      {token.name.startsWith("lineHeight") ? (
        <>
          <br />
          {SAMPLE_TEXT}
        </>
      ) : null}
    </p>
  );
}

/** デザイントークンの一覧。light と dark の値は表示中のテーマによらず併記する。 */
export function TokenTables() {
  return (
    <div data-pagefind-body {...stylex.props(styles.root)}>
      <Section id={COLORS.id} title={COLORS.title}>
        <ColorTable />
      </Section>
      <Section id={SPACE.id} title={SPACE.title}>
        <ScaleList tokens={DS_SPACE_TOKENS} renderSample={spaceSample} />
      </Section>
      <Section id={RADIUS.id} title={RADIUS.title}>
        <ScaleList tokens={DS_RADIUS_TOKENS} renderSample={radiusSample} />
      </Section>
      <Section id={TYPOGRAPHY.id} title={TYPOGRAPHY.title}>
        <ScaleList tokens={DS_TYPOGRAPHY_TOKENS} renderSample={typographySample} />
      </Section>
      <Section id={SHADOW.id} title={SHADOW.title}>
        <ScaleList tokens={DS_SHADOW_TOKENS} renderSample={shadowSample} />
      </Section>
    </div>
  );
}
