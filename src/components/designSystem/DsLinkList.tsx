import * as stylex from "@stylexjs/stylex";
import { Children, type ReactNode } from "react";
import { colors, space, typography } from "@/styles/tokens.stylex.ts";

interface DsLinkListProps {
  children: ReactNode;
  /** 項目がないときに一覧の代わりに表示する文言。 */
  emptyMessage?: string;
}

interface DsLinkListItemProps {
  summary?: string | null;
  /** 型安全な to / params を保つため、TanStack の Link は呼び出し側で書く。 */
  children: ReactNode;
}

const styles = stylex.create({
  list: {
    display: "flex",
    flexDirection: "column",
    listStyle: "none",
    margin: 0,
    padding: 0,
  },
  item: {
    paddingBlock: space.s4,
    borderBlockStartWidth: { default: 1, ":first-child": 0 },
    borderBlockStartStyle: "solid",
    borderBlockStartColor: colors.borderSubtle,
  },
  // reset.css の `a` は color を継承するため、リンク色は親で指定する。
  title: {
    fontSize: typography.fontSizeMd,
    fontWeight: typography.weightMedium,
    color: colors.link,
    textDecoration: { default: "none", ":hover": "underline" },
  },
  summary: {
    marginTop: space.s1,
    fontSize: typography.fontSizeSm,
    color: colors.textSecondary,
  },
  empty: {
    color: colors.textMuted,
  },
});

export function DsLinkList({ children, emptyMessage }: DsLinkListProps) {
  if (Children.count(children) === 0 && emptyMessage !== undefined) {
    return <p {...stylex.props(styles.empty)}>{emptyMessage}</p>;
  }
  return (
    // oxlint-disable-next-line jsx-a11y/no-redundant-roles -- list-style:none で失われる list ロールを VoiceOver 向けに明示
    <ul {...stylex.props(styles.list)} role="list">
      {children}
    </ul>
  );
}

export function DsLinkListItem({ summary, children }: DsLinkListItemProps) {
  return (
    <li {...stylex.props(styles.item)}>
      <span {...stylex.props(styles.title)}>{children}</span>
      {summary ? <p {...stylex.props(styles.summary)}>{summary}</p> : null}
    </li>
  );
}
