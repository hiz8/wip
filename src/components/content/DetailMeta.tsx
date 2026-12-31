import * as stylex from "@stylexjs/stylex";
import { TagChips } from "@/components/common/TagChips.tsx";
import type { ContentType } from "@/types/content.ts";
import { colors, space, typography } from "@/styles/tokens.stylex.ts";

/** 詳細ページの本文の外に表示するメタ情報。持たない項目は省略する。 */
export interface DetailMetaData {
  created?: string;
  updated?: string;
  aliases?: readonly string[];
  tags: readonly string[];
}

interface DetailMetaProps {
  type: Exclude<ContentType, "blog">;
  meta: DetailMetaData;
}

export function hasMeta({ created, updated, aliases = [], tags }: DetailMetaData): boolean {
  return created !== undefined || updated !== undefined || aliases.length > 0 || tags.length > 0;
}

const styles = stylex.create({
  list: {
    display: "grid",
    gridTemplateColumns: "auto minmax(0, 1fr)",
    columnGap: space.s3,
    rowGap: space.s2,
    margin: 0,
    fontSize: typography.fontSizeXs,
    lineHeight: typography.lineHeightNormal,
  },
  label: {
    gridColumnStart: 1,
    color: colors.textMuted,
  },
  // 別名は dd が複数並ぶため、2 件目以降も値の列に揃うよう列を明示する。
  value: {
    gridColumnStart: 2,
    margin: 0,
    color: colors.textSecondary,
    fontVariantNumeric: "tabular-nums",
    overflowWrap: "anywhere",
  },
});

export function DetailMeta({ type, meta }: DetailMetaProps) {
  if (!hasMeta(meta)) return null;
  const { created, updated, aliases = [], tags } = meta;
  return (
    <dl {...stylex.props(styles.list)}>
      {aliases.length > 0 ? (
        <>
          <dt {...stylex.props(styles.label)}>Aliases</dt>
          {aliases.map((alias) => (
            <dd key={alias} {...stylex.props(styles.value)}>
              {alias}
            </dd>
          ))}
        </>
      ) : null}
      {created === undefined ? null : (
        <>
          <dt {...stylex.props(styles.label)}>Created</dt>
          <dd {...stylex.props(styles.value)}>
            <time dateTime={created}>{created.slice(0, 10)}</time>
          </dd>
        </>
      )}
      {updated === undefined ? null : (
        <>
          <dt {...stylex.props(styles.label)}>Updated</dt>
          <dd {...stylex.props(styles.value)}>
            <time dateTime={updated}>{updated.slice(0, 10)}</time>
          </dd>
        </>
      )}
      {tags.length > 0 ? (
        <>
          <dt {...stylex.props(styles.label)}>Tags</dt>
          <dd {...stylex.props(styles.value)}>
            <TagChips type={type} tags={tags} />
          </dd>
        </>
      ) : null}
    </dl>
  );
}
