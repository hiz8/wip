/**
 * `/ds/tokens` で表示するデザイントークンの名前と値。
 *
 * StyleX の `defineVars` はコンパイル時に CSS 変数参照へ置き換わり、実行時に値を取り出せないため、
 * 表示用の値をここに複製する。定義元とのずれは tests/lib/designSystem/tokens.test.ts が検出する。
 * 名前は src/styles/tokens.stylex.ts のキー名、並びは定義順。
 */

export interface DsColorToken {
  name: string;
  light: string;
  dark: string;
}

export interface DsScaleToken {
  name: string;
  value: string;
}

export const DS_COLOR_TOKENS: readonly DsColorToken[] = [
  // テーマで変わる色。light は theme.stylex.ts の lightTheme、dark は darkTheme の値。
  { name: "bgBase", light: "#FBFCFE", dark: "#1B2030" },
  { name: "bgSurface", light: "#FBFCFE", dark: "#1B2030" },
  { name: "bgElevated", light: "#EEF2F8", dark: "#232A3D" },
  { name: "textPrimary", light: "#1C274C", dark: "#E8EAF1" },
  { name: "textSecondary", light: "#3C4567", dark: "#C2C7D8" },
  { name: "textMuted", light: "#6B7185", dark: "#9AA0B4" },
  { name: "borderSubtle", light: "#DFE4EE", dark: "#343C52" },
  { name: "borderStrong", light: "#C2CADD", dark: "#454D66" },
  { name: "link", light: "#0D78AD", dark: "#2DBFEF" },
  { name: "linkHover", light: "#0B6593", dark: "#5FD0F4" },
  { name: "accent", light: "#091581", dark: "#7E94CE" },
  { name: "accentMuted", light: "#3A48A0", dark: "#5E72A6" },
  { name: "focusRing", light: "#0D78AD", dark: "#2DBFEF" },
  // CSS 変数を指す色。light は code-vars.css の :root、dark は [data-theme-resolved="dark"] の値。
  { name: "codeBg", light: "#eaeef6", dark: "#2a3247" },
  { name: "codeBorder", light: "#7c849c", dark: "#7a8090" },
  // テーマで変わる色 (lightTheme / darkTheme)。
  { name: "selectedBg", light: "#DFE6F2", dark: "#2C3650" },
  { name: "hoverBg", light: "rgba(28, 39, 76, 0.06)", dark: "rgba(255, 255, 255, 0.05)" },
  { name: "sidenoteMarker", light: "#B22222", dark: "#FF8A8A" },
  { name: "tagBg", light: "#E6EBF4", dark: "#2E3650" },
  // テーマで変わらない色。tokens.stylex.ts の値を light と dark の両方に使う。
  { name: "navBg", light: "#091581", dark: "#091581" },
  { name: "navIcon", light: "rgba(255, 255, 255, 0.85)", dark: "rgba(255, 255, 255, 0.85)" },
  { name: "navIconActive", light: "#FFFFFF", dark: "#FFFFFF" },
  { name: "navItemHoverBg", light: "rgba(255, 255, 255, 0.10)", dark: "rgba(255, 255, 255, 0.10)" },
  {
    name: "navItemActiveBg",
    light: "rgba(255, 255, 255, 0.18)",
    dark: "rgba(255, 255, 255, 0.18)",
  },
  { name: "navBorder", light: "rgba(255, 255, 255, 0.08)", dark: "rgba(255, 255, 255, 0.08)" },
  // CSS 変数を指す色。light は callout-vars.css の :root、dark は [data-theme-resolved="dark"] の値。
  { name: "calloutNoteBg", light: "#eef4fb", dark: "#22344f" },
  { name: "calloutQuoteBg", light: "#f5f1e8", dark: "#3a3426" },
  { name: "calloutTipBg", light: "#eef7ee", dark: "#233c2a" },
  { name: "calloutInfoBg", light: "#eaf3f5", dark: "#1d3b43" },
  { name: "calloutWarningBg", light: "#fcf3e6", dark: "#463420" },
];

export const DS_SPACE_TOKENS: readonly DsScaleToken[] = [
  { name: "s0", value: "0" },
  { name: "s1", value: "0.25rem" },
  { name: "s2", value: "0.5rem" },
  { name: "s3", value: "0.75rem" },
  { name: "s4", value: "1rem" },
  { name: "s5", value: "1.5rem" },
  { name: "s6", value: "2rem" },
  { name: "s7", value: "3rem" },
  { name: "s8", value: "4rem" },
  { name: "s9", value: "6rem" },
];

export const DS_RADIUS_TOKENS: readonly DsScaleToken[] = [
  { name: "none", value: "0" },
  { name: "sm", value: "0.25rem" },
  { name: "md", value: "0.5rem" },
  { name: "lg", value: "0.75rem" },
  { name: "pill", value: "999px" },
  { name: "circle", value: "50%" },
];

export const DS_TYPOGRAPHY_TOKENS: readonly DsScaleToken[] = [
  // フォント系は font-vars.css のフォントスタック。
  {
    name: "fontSans",
    value:
      '"Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", system-ui, -apple-system, sans-serif',
  },
  {
    name: "fontBrand",
    value:
      '-apple-system, "Segoe UI", Roboto, "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", sans-serif',
  },
  {
    name: "fontMono",
    value: '"JetBrains Mono", "SFMono-Regular", Menlo, Consolas, "Liberation Mono", monospace',
  },
  {
    name: "fontSerif",
    value: '"Source Serif 4", "Hiragino Mincho ProN", "Yu Mincho", Georgia, serif',
  },
  { name: "fontSizeXs", value: "0.75rem" },
  { name: "fontSizeSm", value: "0.875rem" },
  { name: "fontSizeMd", value: "1rem" },
  { name: "fontSizeLg", value: "1.125rem" },
  { name: "fontSizeXl", value: "1.25rem" },
  { name: "fontSize2xl", value: "1.5rem" },
  { name: "fontSize3xl", value: "1.875rem" },
  { name: "fontSize4xl", value: "3.25rem" },
  { name: "lineHeightTight", value: "1.25" },
  { name: "lineHeightNormal", value: "1.5" },
  { name: "lineHeightRelaxed", value: "1.75" },
  { name: "weightRegular", value: "400" },
  { name: "weightMedium", value: "500" },
  { name: "weightSemibold", value: "600" },
  { name: "weightBold", value: "700" },
];

export const DS_SHADOW_TOKENS: readonly DsScaleToken[] = [
  { name: "sm", value: "0 1px 2px rgba(0, 0, 0, 0.04)" },
  { name: "md", value: "0 2px 8px rgba(0, 0, 0, 0.06)" },
  { name: "lg", value: "0 8px 24px rgba(0, 0, 0, 0.08)" },
  { name: "focus", value: "0 0 0 3px rgba(14, 127, 184, 0.35)" },
  { name: "book", value: "0 6px 14px rgba(28, 39, 76, 0.18), 0 2px 4px rgba(28, 39, 76, 0.10)" },
];
