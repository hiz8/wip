import * as stylex from "@stylexjs/stylex";

const MOTION_OK = "@media (prefers-reduced-motion: no-preference)";

// 周期のほとんどは静かに光り、最後の数秒だけ、すっと暗くなってから一瞬強く光る。
// 星は 2px 以下で不透明度だけでは変化が見えにくいため、大きさも少し変える。
const twinkle = stylex.keyframes({
  "0%": { opacity: 0.85, transform: "scale(1)" },
  "94%": { opacity: 0.85, transform: "scale(1)" },
  "96.5%": { opacity: 0.25, transform: "scale(0.8)" },
  "98%": { opacity: 1, transform: "scale(1.4)" },
  "100%": { opacity: 0.85, transform: "scale(1)" },
});

const styles = stylex.create({
  sky: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    // テーマは CSS 変数で切り替える。visibility と違い、非表示の間はアニメーションも止まる。
    // oxlint-disable-next-line @stylexjs/valid-styles -- 規則が display に var() を認めていない
    display: "var(--banner-stars-display)",
  },
  star: {
    position: "absolute",
    borderRadius: "50%",
    opacity: 0.85,
  },
  // 7 個がそれぞれ 30〜60 秒に 1 度瞬き、空全体では平均 6 秒強に 1 度になる。
  twinkling: {
    animationName: { default: "none", [MOTION_OK]: twinkle },
    // random() は要素ごとに別の値になるため、星が揃って瞬くことはない。
    // 負の delay で周期の途中から始め、開いた直後からばらけさせる。
    // 未対応ブラウザでは全部の星が同時に瞬いてしまうため、周期を 0s にして静止させる。
    animationDuration: stylex.firstThatWorks("random(30s, 60s)", "0s"),
    animationDelay: stylex.firstThatWorks("random(-60s, 0s)", "0s"),
    animationTimingFunction: "ease-in-out",
    animationIterationCount: "infinite",
  },
  place: (x: string, y: string, size: string, color: string) => ({
    left: x,
    top: y,
    width: size,
    height: size,
    backgroundColor: color,
  }),
});

interface Star {
  /** バナー内の位置 (%) */
  x: number;
  y: number;
  /** 直径 (px) */
  size: number;
  alpha: number;
  bluish?: boolean;
  /** 瞬く星。騒がしくならないよう半数に留める。 */
  twinkles?: boolean;
}

const STARS: readonly Star[] = [
  { x: 14, y: 18, size: 2, alpha: 0.9, twinkles: true },
  { x: 33, y: 11, size: 1.4, alpha: 0.7 },
  { x: 47, y: 23, size: 1.4, alpha: 0.6, bluish: true, twinkles: true },
  { x: 61, y: 13, size: 2, alpha: 0.85, twinkles: true },
  { x: 76, y: 20, size: 1.4, alpha: 0.65 },
  { x: 89, y: 12, size: 1.4, alpha: 0.55, bluish: true, twinkles: true },
  { x: 9, y: 35, size: 1.4, alpha: 0.6, twinkles: true },
  { x: 25, y: 42, size: 2, alpha: 0.8 },
  { x: 52, y: 37, size: 1.4, alpha: 0.55, bluish: true, twinkles: true },
  { x: 69, y: 45, size: 1.4, alpha: 0.6 },
  { x: 83, y: 38, size: 2, alpha: 0.7, twinkles: true },
  { x: 18, y: 53, size: 1.4, alpha: 0.5 },
  { x: 43, y: 56, size: 1.4, alpha: 0.5, bluish: true },
  { x: 72, y: 58, size: 1.4, alpha: 0.55 },
];

export function StarrySky() {
  return (
    <div aria-hidden="true" {...stylex.props(styles.sky)}>
      {STARS.map(({ x, y, size, alpha, bluish, twinkles }) => (
        <span
          key={`${x}-${y}`}
          {...stylex.props(
            styles.star,
            twinkles && styles.twinkling,
            styles.place(
              `${x}%`,
              `${y}%`,
              `${size}px`,
              `rgba(${bluish ? "220, 230, 255" : "255, 255, 255"}, ${alpha})`,
            ),
          )}
        />
      ))}
    </div>
  );
}
