import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { Icon, type IconType } from "@/components/common/Icon.tsx";
import { ThemeToggle } from "@/components/common/ThemeToggle.tsx";
import { Tooltip } from "@/components/common/Tooltip.tsx";
import { colors, radius, space } from "@/styles/tokens.stylex.ts";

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

// Tooltip.stories.tsx のトリガーと同じ見た目にする。
const styles = stylex.create({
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
});

/** コンポーネントページのデモ。key は DsComponentMeta.slug。 */
export const DS_COMPONENT_DEMOS: Readonly<Record<string, readonly DsDemo[]>> = {
  Icon: [
    {
      title: "種類",
      render: () => ICON_TYPES.map((type) => <Icon key={type} type={type} label={type} />),
    },
    {
      title: "サイズ",
      render: () =>
        ICON_SIZES.map((size) => (
          <Icon key={size} type="home" size={size} label={`home ${size}px`} />
        )),
    },
  ],
  ThemeToggle: [{ title: "基本", render: () => <ThemeToggle /> }],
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
