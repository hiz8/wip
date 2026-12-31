import * as stylex from "@stylexjs/stylex";
import { Link } from "@tanstack/react-router";
import { colors, space, typography } from "@/styles/tokens.stylex.ts";
import { TreeDrawerTrigger } from "@/components/layout/TreeDrawerTrigger.tsx";

interface IndexPageHeaderProps {
  title: string;
  /** 指定するとタグ一覧へのリンクを見出しの下に表示する。 */
  tagsTo?: "/notes/tags" | "/glossary/tags" | "/books/tags";
}

const styles = stylex.create({
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: space.s2,
    marginBottom: space.s3,
  },
  heading: {
    fontFamily: typography.fontBrand,
    fontSize: typography.fontSize3xl,
    fontWeight: typography.weightMedium,
    lineHeight: typography.lineHeightTight,
    letterSpacing: "-0.01em",
  },
  tagsLink: {
    display: "inline-block",
    color: colors.link,
    fontSize: typography.fontSizeSm,
    textDecoration: { default: "none", ":hover": "underline" },
    marginBottom: space.s4,
  },
});

// 一覧ページ共通のヘッダ (大見出し + タグ一覧リンク)。狭い画面ではツリーを開くボタンを見出しの左に置く。
export function IndexPageHeader({ title, tagsTo }: IndexPageHeaderProps) {
  return (
    <>
      <div {...stylex.props(styles.titleRow)}>
        <TreeDrawerTrigger />
        <h1 {...stylex.props(styles.heading)}>{title}</h1>
      </div>
      {tagsTo !== undefined && (
        <Link to={tagsTo} {...stylex.props(styles.tagsLink)}>
          Tags
        </Link>
      )}
    </>
  );
}
