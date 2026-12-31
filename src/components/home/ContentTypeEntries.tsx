import * as stylex from "@stylexjs/stylex";
import { Link } from "@tanstack/react-router";
import { ContentTypeIcon } from "@/components/common/ContentTypeIcon.tsx";
import { CONTENT_TYPE_LABELS } from "@/components/common/contentTypeLabels.ts";
import type { ContentType } from "@/types/content.ts";
import { colors, radius, space, typography } from "@/styles/tokens.stylex.ts";

const ENTRIES: ReadonlyArray<{
  type: ContentType;
  to: "/notes" | "/glossary" | "/books" | "/blog";
}> = [
  { type: "notes", to: "/notes" },
  { type: "glossary", to: "/glossary" },
  { type: "books", to: "/books" },
  { type: "blog", to: "/blog" },
];

// 同一ファイルのフラットな文字列 const (StyleX media-query order の制約。
// AppShell.tsx 冒頭コメント参照)。
// バナー列 (320px) と並べても 4 枚が 1 行に収まる幅。
const BP_CATS_WIDE = "@media (min-width: 1100px)";

const styles = stylex.create({
  list: {
    display: "grid",
    gridTemplateColumns: {
      default: "repeat(2, minmax(0, 1fr))",
      [BP_CATS_WIDE]: "repeat(4, minmax(0, 1fr))",
    },
    gap: space.s3,
    listStyle: "none",
    margin: 0,
    padding: 0,
  },
  card: {
    display: "grid",
    gridTemplateColumns: "2.5rem minmax(0, 1fr)",
    alignItems: "center",
    gap: space.s3,
    padding: space.s3,
    backgroundColor: {
      default: colors.bgSurface,
      ":hover": colors.hoverBg,
      ":focus-visible": colors.hoverBg,
    },
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderSubtle,
    borderRadius: radius.lg,
    color: colors.textPrimary,
    textDecoration: "none",
    transitionProperty: "background-color",
    transitionDuration: "120ms",
  },
  iconTile: {
    width: "2.5rem",
    height: "2.5rem",
    borderRadius: radius.lg,
    backgroundColor: colors.bgElevated,
    display: "grid",
    placeItems: "center",
    color: colors.accent,
    lineHeight: 0,
  },
  name: {
    fontFamily: typography.fontBrand,
    fontSize: typography.fontSizeMd,
    fontWeight: typography.weightMedium,
    lineHeight: typography.lineHeightTight,
    color: colors.textPrimary,
  },
});

// コンテンツタイプ別の入り口カード (アイコン + 名前)。
export function ContentTypeEntries() {
  return (
    // oxlint-disable-next-line jsx-a11y/no-redundant-roles -- list-style:none で失われる list ロールを VoiceOver 向けに明示
    <ul {...stylex.props(styles.list)} role="list">
      {ENTRIES.map((entry) => (
        <li key={entry.type}>
          <Link to={entry.to} {...stylex.props(styles.card)}>
            <span {...stylex.props(styles.iconTile)} aria-hidden="true">
              <ContentTypeIcon type={entry.type} size={22} />
            </span>
            <span {...stylex.props(styles.name)}>{CONTENT_TYPE_LABELS[entry.type]}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
