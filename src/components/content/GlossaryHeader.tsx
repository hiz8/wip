import * as stylex from "@stylexjs/stylex";
import { colors, space, typography } from "@/styles/tokens.stylex.ts";

interface GlossaryHeaderProps {
  term: string;
}

const styles = stylex.create({
  title: {
    fontSize: typography.fontSize3xl,
    fontWeight: typography.weightSemibold,
    lineHeight: typography.lineHeightTight,
    marginBottom: space.s5,
    color: colors.textPrimary,
  },
});

export function GlossaryHeader({ term }: GlossaryHeaderProps) {
  return (
    <header>
      <h1 {...stylex.props(styles.title)}>{term}</h1>
    </header>
  );
}
