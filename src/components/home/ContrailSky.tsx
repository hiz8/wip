import * as stylex from "@stylexjs/stylex";

// 同一ファイルのフラットな文字列 const (StyleX media-query order の制約)。
const BP_HOME_MID = "@media (min-width: 768px)";
const MOTION_OK = "@media (prefers-reduced-motion: no-preference)";

// 飛行機雲は空に対して静止し、先端だけが伸びて古い側から薄れる。長さ方向の模様がないため、
// 「先端が細く濃く、末尾が広く薄い」帯を等速で流すだけで同じ見え方になり、transform だけで済む。
// 帯はバナー幅の 2.5 倍なので、先端が抜けた後も雲が残り、ゆっくり消える。
// 41% 以降は画面外で待機し、次の飛行機雲までの間になる。
const cross = stylex.keyframes({
  "0%": { transform: "translateX(-102%)" },
  "41%": { transform: "translateX(32%)" },
  "100%": { transform: "translateX(32%)" },
});

// CSS の random() は要素とプロパティごとに 1 度だけ値を決めるため、結果はページを開くたびに
// 変わり、表示中は固定される。未対応ブラウザは firstThatWorks の 2 つ目の固定値を使う。
const styles = stylex.create({
  sky: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    color: "#fff",
    opacity: 0.9,
    // テーマは CSS 変数で切り替える。visibility と違い、非表示の間はアニメーションも止まる。
    // oxlint-disable-next-line @stylexjs/valid-styles -- 規則が display に var() を認めていない
    display: "var(--banner-contrail-display)",
  },
  mirrored: {
    transform: "scaleX(-1)",
  },
  path: {
    position: "absolute",
    left: 0,
    width: "100%",
    height: stylex.firstThatWorks("random(9px, 14px)", "12px"),
    transformOrigin: "left center",
  },
  // 線が文字に重なると打ち消し線に見えるため、縦列では文字の上、横帯では文字の右側を通す。
  // random() の範囲もこの条件を満たす幅に収める。
  pathFirst: {
    left: {
      default: stylex.firstThatWorks("random(54%, 64%)", "56%"),
      [BP_HOME_MID]: 0,
    },
    top: {
      default: "100%",
      [BP_HOME_MID]: stylex.firstThatWorks("random(24%, 35%)", "33%"),
    },
    transform: {
      default: stylex.firstThatWorks("rotate(random(-48deg, -36deg))", "rotate(-40deg)"),
      [BP_HOME_MID]: stylex.firstThatWorks("rotate(random(-38deg, -20deg))", "rotate(-31deg)"),
    },
  },
  pathSecond: {
    top: {
      default: stylex.firstThatWorks("random(8%, 16%)", "14%"),
      [BP_HOME_MID]: stylex.firstThatWorks("random(14%, 32%)", "24%"),
    },
    transform: {
      default: stylex.firstThatWorks("rotate(random(-11deg, -8deg))", "rotate(-9deg)"),
      [BP_HOME_MID]: stylex.firstThatWorks("rotate(random(-20deg, -5deg))", "rotate(-16deg)"),
    },
  },
  trail: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "250%",
    height: "100%",
    // アニメーションしないとき (動きを減らす設定・開始待ち) は画面外に置く。
    transform: "translateX(-102%)",
    animationName: { default: "none", [MOTION_OK]: cross },
    // 2 本の周期が別々の値になるので、間隔も繰り返すたびに少しずつずれる。
    animationDuration: stylex.firstThatWorks("random(95s, 120s)", "105s"),
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
  },
  delayFirst: { animationDelay: "5s" },
  delaySecond: { animationDelay: stylex.firstThatWorks("random(52s, 66s)", "58s") },
  vapor: {
    display: "block",
    width: "100%",
    height: "100%",
    filter: "blur(0.4px)",
    maskImage:
      "linear-gradient(to right, transparent 20%, rgba(0, 0, 0, 0.3) 55%, rgba(0, 0, 0, 0.75) 85%, #000 100%)",
  },
  plane: {
    position: "absolute",
    top: "calc(50% - 0.5px)",
    right: 0,
    width: 2.5,
    height: 1,
    backgroundColor: "currentColor",
  },
});

// 先端 (右端) から末尾へ広がる帯。入れ子に重ねて縁を柔らかくする。
const VAPOR_HALF_HEIGHTS = [11, 8, 5, 2.5];

function Trail({ second = false }: { second?: boolean }) {
  return (
    <div {...stylex.props(styles.trail, second ? styles.delaySecond : styles.delayFirst)}>
      <svg viewBox="0 0 1000 24" preserveAspectRatio="none" {...stylex.props(styles.vapor)}>
        {VAPOR_HALF_HEIGHTS.map((h) => (
          <polygon
            key={h}
            points={`0,${12 - h} 992,11 992,13 0,${12 + h}`}
            fill="currentColor"
            fillOpacity={0.4}
          />
        ))}
      </svg>
      <span {...stylex.props(styles.plane)} />
    </div>
  );
}

export function ContrailSky() {
  return (
    <div aria-hidden="true">
      <div {...stylex.props(styles.sky)}>
        <div {...stylex.props(styles.path, styles.pathFirst)}>
          <Trail />
        </div>
      </div>
      <div {...stylex.props(styles.sky, styles.mirrored)}>
        <div {...stylex.props(styles.path, styles.pathSecond)}>
          <Trail second />
        </div>
      </div>
    </div>
  );
}
