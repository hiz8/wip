import { useCallback, useState } from "react";
import * as stylex from "@stylexjs/stylex";
import { Icon } from "@/components/common/Icon.tsx";
import { Tooltip } from "@/components/common/Tooltip.tsx";
import { radius, space } from "@/styles/tokens.stylex.ts";

// 同一ファイルのフラットな文字列 const (StyleX media-query order の制約)。
const BP_HOME_MID = "@media (min-width: 768px)";
const MOTION_OK = "@media (prefers-reduced-motion: no-preference)";

// 飛行機雲は空に対して静止し、先端だけが伸びて古い側から薄れる。長さ方向の模様がないため、
// 「先端が細く濃く、末尾が広く薄い」帯を等速で流すだけで同じ見え方になり、transform だけで済む。
// 帯はバナー幅の 4 倍なので、先端が抜けた後も雲が残り、ゆっくり消える。
// 41% 以降は画面外で待機し、次の飛行機雲までの間になる。
const cross = stylex.keyframes({
  "0%": { transform: "translateX(-102%)" },
  "41%": { transform: "translateX(12%)" },
  "100%": { transform: "translateX(12%)" },
});

const styles = stylex.create({
  sky: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    color: "#fff",
    opacity: "var(--banner-contrail-opacity)",
  },
  mirrored: {
    transform: "scaleX(-1)",
  },
  path: {
    position: "absolute",
    left: 0,
    width: "100%",
    height: 24,
    transformOrigin: "left center",
  },
  // 線が文字に重なると打ち消し線に見えるため、縦列では文字の上、横帯では文字の右側を通す。
  pathFirst: {
    left: { default: "54%", [BP_HOME_MID]: 0 },
    top: { default: "100%", [BP_HOME_MID]: "33%" },
    transform: { default: "rotate(-40deg)", [BP_HOME_MID]: "rotate(-31deg)" },
  },
  pathSecond: {
    top: { default: "14%", [BP_HOME_MID]: "24%" },
    transform: { default: "rotate(-9deg)", [BP_HOME_MID]: "rotate(-16deg)" },
  },
  trail: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "400%",
    height: "100%",
    // アニメーションしないとき (動きを減らす設定・開始待ち) は画面外に置く。
    transform: "translateX(-102%)",
    animationName: { default: "none", [MOTION_OK]: cross },
    animationDuration: "90s",
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
  },
  // 90 秒周期の 2 本を半周期ずらし、45 秒おきに交互に横切らせる。
  delayFirst: { animationDelay: "2s" },
  delaySecond: { animationDelay: "47s" },
  paused: { animationPlayState: "paused" },
  vapor: {
    display: "block",
    width: "100%",
    height: "100%",
    filter: "blur(0.6px)",
    maskImage:
      "linear-gradient(to right, transparent 20%, rgba(0, 0, 0, 0.3) 55%, rgba(0, 0, 0, 0.75) 85%, #000 100%)",
  },
  plane: {
    position: "absolute",
    top: "calc(50% - 1px)",
    right: 0,
    width: 4,
    height: 2,
    borderRadius: 1,
    backgroundColor: "currentColor",
  },
  toggle: {
    position: "absolute",
    zIndex: 1,
    right: space.s3,
    top: { default: space.s3, [BP_HOME_MID]: "auto" },
    bottom: { default: "auto", [BP_HOME_MID]: space.s3 },
    // 動かすものがない「動きを減らす」設定では操作も出さない。
    display: { default: "none", [MOTION_OK]: "flex" },
    alignItems: "center",
    justifyContent: "center",
    width: 32,
    height: 32,
    padding: 0,
    borderWidth: 0,
    borderRadius: radius.sm,
    backgroundColor: "transparent",
    color: "var(--banner-tagline)",
    cursor: "pointer",
  },
});

// 先端 (右端) から末尾へ広がる帯。入れ子に重ねて縁を柔らかくする。
const VAPOR_HALF_HEIGHTS = [11, 8, 5, 2.5];

function Trail({ paused, second = false }: { paused: boolean; second?: boolean }) {
  return (
    <div
      {...stylex.props(
        styles.trail,
        second ? styles.delaySecond : styles.delayFirst,
        paused && styles.paused,
      )}
    >
      <svg viewBox="0 0 1000 24" preserveAspectRatio="none" {...stylex.props(styles.vapor)}>
        {VAPOR_HALF_HEIGHTS.map((h) => (
          <polygon
            key={h}
            points={`0,${12 - h} 992,11.4 992,12.6 0,${12 + h}`}
            fill="currentColor"
            fillOpacity={0.4}
          />
        ))}
      </svg>
      <span {...stylex.props(styles.plane)} />
    </div>
  );
}

// 自動で動き続けるため、停止ボタンを必ず添える (WCAG 2.2.2)。
export function ContrailSky() {
  const [paused, setPaused] = useState(false);
  const handleClick = useCallback(() => setPaused((current) => !current), []);
  const label = paused ? "飛行機雲を動かす" : "飛行機雲を止める";
  return (
    <>
      <div aria-hidden="true" {...stylex.props(styles.sky)}>
        <div {...stylex.props(styles.path, styles.pathFirst)}>
          <Trail paused={paused} />
        </div>
      </div>
      <div aria-hidden="true" {...stylex.props(styles.sky, styles.mirrored)}>
        <div {...stylex.props(styles.path, styles.pathSecond)}>
          <Trail paused={paused} second />
        </div>
      </div>
      <Tooltip label={label}>
        <button
          type="button"
          aria-label={label}
          onClick={handleClick}
          {...stylex.props(styles.toggle)}
        >
          <Icon type={paused ? "play" : "pause"} size={16} />
        </button>
      </Tooltip>
    </>
  );
}
