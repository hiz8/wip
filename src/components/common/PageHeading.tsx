import * as stylex from "@stylexjs/stylex";
import { colors, space, typography } from "@/styles/tokens.stylex.ts";

interface PageHeadingProps {
  title: string;
  /** 見出し直下の補足文。 */
  lead?: string | null;
}

const styles = stylex.create({
  heading: {
    fontFamily: typography.fontBrand,
    fontSize: typography.fontSize3xl,
    fontWeight: typography.weightMedium,
    lineHeight: typography.lineHeightTight,
    letterSpacing: "-0.01em",
    marginBottom: space.s6,
  },
  headingWithLead: {
    marginBottom: space.s3,
  },
  lead: {
    marginBottom: space.s6,
    fontSize: typography.fontSizeMd,
    lineHeight: typography.lineHeightRelaxed,
    color: colors.textSecondary,
  },
});

export function PageHeading({ title, lead }: PageHeadingProps) {
  const hasLead = lead !== undefined && lead !== null && lead !== "";
  return (
    <>
      <h1 {...stylex.props(styles.heading, hasLead && styles.headingWithLead)}>{title}</h1>
      {hasLead ? <p {...stylex.props(styles.lead)}>{lead}</p> : null}
    </>
  );
}
