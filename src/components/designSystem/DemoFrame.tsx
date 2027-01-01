import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { colors, radius, space, typography } from "@/styles/tokens.stylex.ts";

interface DemoFrameProps {
  title: string;
  children: ReactNode;
}

const styles = stylex.create({
  section: {
    marginBottom: space.s6,
  },
  title: {
    marginBottom: space.s3,
    fontSize: typography.fontSizeMd,
    fontWeight: typography.weightMedium,
  },
  frame: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: space.s5,
    padding: space.s6,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderSubtle,
    borderRadius: radius.md,
  },
});

/** 見出し付きのデモ枠。 */
export function DemoFrame({ title, children }: DemoFrameProps) {
  return (
    <section {...stylex.props(styles.section)}>
      <h3 {...stylex.props(styles.title)}>{title}</h3>
      {/* 見本の中のラベルが検索結果に混ざらないようにする */}
      <div data-pagefind-ignore {...stylex.props(styles.frame)}>
        {children}
      </div>
    </section>
  );
}
