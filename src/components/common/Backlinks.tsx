import { useMemo } from "react";
import * as stylex from "@stylexjs/stylex";
import { Link } from "@tanstack/react-router";
import type { BacklinkRef } from "@/types/content.ts";
import { colors, space, typography } from "@/styles/tokens.stylex.ts";
import { ContentTypeIcon } from "./ContentTypeIcon.tsx";

interface BacklinksProps {
  links: readonly BacklinkRef[];
}

const styles = stylex.create({
  section: {
    fontSize: typography.fontSizeSm,
  },
  heading: {
    fontSize: typography.fontSizeXs,
    fontWeight: typography.weightSemibold,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: colors.textMuted,
    marginBottom: space.s2,
  },
  list: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: "flex",
    flexDirection: "column",
    gap: space.s2,
  },
  item: {
    display: "flex",
    alignItems: "center",
    gap: space.s2,
    color: colors.textSecondary,
  },
  iconWrapper: {
    color: colors.textMuted,
    flexShrink: 0,
    display: "inline-flex",
  },
  link: {
    color: colors.link,
    textDecoration: { default: "none", ":hover": "underline" },
  },
});

function BacklinkBody({ backlink }: { backlink: BacklinkRef }) {
  const { slug, title, type } = backlink;
  const slugParams = useMemo(() => ({ slug }), [slug]);
  const isbnParams = useMemo(() => ({ isbn: slug }), [slug]);
  if (type === "notes") {
    return (
      <Link to="/notes/$slug" params={slugParams} {...stylex.props(styles.link)}>
        {title}
      </Link>
    );
  }
  if (type === "glossary") {
    return (
      <Link to="/glossary/$slug" params={slugParams} {...stylex.props(styles.link)}>
        {title}
      </Link>
    );
  }
  if (type === "books") {
    return (
      <Link to="/books/$isbn" params={isbnParams} {...stylex.props(styles.link)}>
        {title}
      </Link>
    );
  }
  return <span>{title}</span>;
}

export function Backlinks({ links }: BacklinksProps) {
  if (links.length === 0) return null;
  return (
    <section {...stylex.props(styles.section)} aria-label="Backlinks">
      <h2 {...stylex.props(styles.heading)}>Backlinks</h2>
      <ul {...stylex.props(styles.list)}>
        {links.map((backlink) => (
          <li key={`${backlink.type}:${backlink.slug}`} {...stylex.props(styles.item)}>
            <span {...stylex.props(styles.iconWrapper)} aria-hidden="true">
              <ContentTypeIcon type={backlink.type} size={14} />
            </span>
            <BacklinkBody backlink={backlink} />
          </li>
        ))}
      </ul>
    </section>
  );
}
