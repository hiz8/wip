import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { Icon, type IconType } from "@/components/common/Icon.tsx";
import { ThemeToggle } from "@/components/common/ThemeToggle.tsx";
import { Tooltip } from "@/components/common/Tooltip.tsx";
import { colors, radius, space, typography } from "@/styles/tokens.stylex.ts";

export interface DsDemo {
  title: string;
  render: () => ReactNode;
}

const ICON_TYPES: readonly IconType[] = [
  "home",
  "notebook",
  "notes",
  "book",
  "blog",
  "works",
  "github",
  "global",
];

const ICON_SIZES = [16, 20, 28] as const;

const styles = stylex.create({
  iconItem: {
    display: "inline-flex",
    flexDirection: "column",
    alignItems: "center",
    gap: space.s2,
  },
  iconName: {
    fontFamily: typography.fontMono,
    fontSize: typography.fontSizeXs,
    color: colors.textSecondary,
  },
  // Tooltip.stories.tsx のトリガーと同じ見た目にする。
  trigger: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: space.s2,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    backgroundColor: colors.bgElevated,
    color: colors.textPrimary,
    cursor: "pointer",
  },
  navSurface: {
    display: "inline-flex",
    padding: space.s3,
    borderRadius: radius.md,
    backgroundColor: colors.navBg,
  },
});

/** コンポーネントページのデモ。key は DsComponentMeta.slug。 */
export const DS_COMPONENT_DEMOS: Readonly<Record<string, readonly DsDemo[]>> = {
  Icon: [
    {
      title: "種類",
      // 名前をテキストで添えるため、アイコンは装飾にして重複して読み上げないようにする。
      render: () =>
        ICON_TYPES.map((type) => (
          <span key={type} {...stylex.props(styles.iconItem)}>
            <Icon type={type} />
            <span {...stylex.props(styles.iconName)}>{type}</span>
          </span>
        )),
    },
    {
      title: "サイズ",
      render: () =>
        ICON_SIZES.map((size) => (
          <Icon key={size} type="home" size={size} label={`home ${size}px`} />
        )),
    },
  ],
  ThemeToggle: [
    {
      title: "基本",
      // ThemeToggle はナビレール用の白系の配色なので、実際の置き場所と同じ下地に載せる。
      render: () => (
        <div data-demo-surface="nav" {...stylex.props(styles.navSurface)}>
          <ThemeToggle />
        </div>
      ),
    },
  ],
  Tooltip: [
    {
      title: "基本",
      // サイトの検索トリガーと紛れないように、動作を想像させないラベルにする。
      render: () => (
        <Tooltip label="ツールチップの例">
          <button type="button" aria-label="ツールチップの例" {...stylex.props(styles.trigger)}>
            <Icon type="global" size={20} />
          </button>
        </Tooltip>
      ),
    },
  ],
};
