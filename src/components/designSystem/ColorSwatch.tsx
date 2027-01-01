import * as stylex from "@stylexjs/stylex";
import { DS_COLOR_TOKENS, type DsColorToken } from "@/lib/designSystem/tokens.ts";
import { colors, radius } from "@/styles/tokens.stylex.ts";

interface ColorSwatchProps {
  /** トークン名。 */
  name: string;
  value: string;
  theme: "light" | "dark";
}

function colorToken(name: string): DsColorToken {
  const token = DS_COLOR_TOKENS.find((candidate) => candidate.name === name);
  if (!token) throw new Error(`色トークン "${name}" がありません`);
  return token;
}

// 半透明色の見本に敷く下地。nav 系の色はテーマによらず navBg の上で使う。
const BG_BASE = colorToken("bgBase");
const NAV_BG = colorToken("navBg");

const styles = stylex.create({
  swatch: {
    width: "1.5rem",
    height: "1.5rem",
    flexShrink: 0,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderSubtle,
  },
  background: (value: string) => ({ backgroundColor: value }),
  // backgroundColor の上に backgroundImage が描かれるため、単色の gradient で色を重ねる。
  layered: (base: string, overlay: string) => ({
    backgroundColor: base,
    backgroundImage: overlay,
  }),
});

/** 色トークンの見本。 */
export function ColorSwatch({ name, value, theme }: ColorSwatchProps) {
  // 半透明色は下地がないと地色に溶けて見えない。
  const base = value.startsWith("rgba(")
    ? (name.startsWith("nav") ? NAV_BG : BG_BASE)[theme]
    : undefined;
  const fill =
    base === undefined
      ? styles.background(value)
      : styles.layered(base, `linear-gradient(${value}, ${value})`);
  return <span aria-hidden="true" data-swatch-base={base} {...stylex.props(styles.swatch, fill)} />;
}
