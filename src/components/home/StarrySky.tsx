import * as stylex from "@stylexjs/stylex";

const MOTION_OK = "@media (prefers-reduced-motion: no-preference)";

// 普段は静かに光り、ときどき暗くなってから一瞬だけ強く光る。
// 星は 2px 以下で不透明度だけでは変化が見えにくいため、大きさも少し変える。
const twinkle = stylex.keyframes({
  "0%": { opacity: 0.85, transform: "scale(1)" },
  "45%": { opacity: 0.85, transform: "scale(1)" },
  "58%": { opacity: 0.2, transform: "scale(0.8)" },
  "68%": { opacity: 1, transform: "scale(1.5)" },
  "78%": { opacity: 0.45, transform: "scale(0.9)" },
  "92%": { opacity: 0.85, transform: "scale(1)" },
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
    animationName: { default: "none", [MOTION_OK]: twinkle },
    // random() は要素ごとに別の値になるため、星が揃って瞬くことはない。
    // 負の delay で周期の途中から始め、開いた直後からばらけさせる。
    animationDuration: stylex.firstThatWorks("random(4s, 9s)", "6s"),
    animationDelay: stylex.firstThatWorks("random(-9s, 0s)", "0s"),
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
}

const STARS: readonly Star[] = [
  { x: 14, y: 18, size: 2, alpha: 0.9 },
  { x: 33, y: 11, size: 1.4, alpha: 0.7 },
  { x: 47, y: 23, size: 1.4, alpha: 0.6, bluish: true },
  { x: 61, y: 13, size: 2, alpha: 0.85 },
  { x: 76, y: 20, size: 1.4, alpha: 0.65 },
  { x: 89, y: 12, size: 1.4, alpha: 0.55, bluish: true },
  { x: 9, y: 35, size: 1.4, alpha: 0.6 },
  { x: 25, y: 42, size: 2, alpha: 0.8 },
  { x: 52, y: 37, size: 1.4, alpha: 0.55, bluish: true },
  { x: 69, y: 45, size: 1.4, alpha: 0.6 },
  { x: 83, y: 38, size: 2, alpha: 0.7 },
  { x: 18, y: 53, size: 1.4, alpha: 0.5 },
  { x: 43, y: 56, size: 1.4, alpha: 0.5, bluish: true },
  { x: 72, y: 58, size: 1.4, alpha: 0.55 },
];

export function StarrySky() {
  return (
    <div aria-hidden="true" {...stylex.props(styles.sky)}>
      {STARS.map(({ x, y, size, alpha, bluish }) => (
        <span
          key={`${x}-${y}`}
          {...stylex.props(
            styles.star,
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
