import * as stylex from "@stylexjs/stylex";
import { useCallback, useEffect, useMemo, useRef } from "react";
import type { TocEntry } from "@/types/content.ts";
import { colors, space, typography } from "@/styles/tokens.stylex.ts";
import { useTocActive } from "./useTocActive.ts";

interface TocProps {
  entries: readonly TocEntry[];
  /** side: 見出し付きの独立した列。inline: 見出しを持つ折りたたみの中身。 */
  variant?: "side" | "inline";
}

/** 見出しが 1 つ以下のページでは目次を出さない。 */
export function hasToc(entries: readonly TocEntry[]): boolean {
  return entries.length >= 2;
}

const styles = stylex.create({
  nav: {
    minHeight: 0,
    overflowY: "auto",
    // reset.css は <html> に `scroll-behavior: smooth` を設定しているが、TOC の
    // 自己スクロールは <nav> 内で起きるため、このプロパティはここにも必要。
    scrollBehavior: "smooth",
  },
  heading: {
    marginBottom: space.s2,
    fontSize: typography.fontSizeXs,
    fontWeight: typography.weightSemibold,
    lineHeight: typography.lineHeightNormal,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: colors.textMuted,
  },
  list: {
    display: "flex",
    flexDirection: "column",
    listStyle: "none",
    margin: 0,
    padding: 0,
    borderInlineStartWidth: 1,
    borderInlineStartStyle: "solid",
    borderInlineStartColor: colors.borderSubtle,
  },
  link: {
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: 2,
    overflow: "hidden",
    boxSizing: "border-box",
    paddingBlock: space.s1,
    paddingInline: space.s2,
    // 現在地の線を list の線に重ねる。
    marginInlineStart: -1,
    borderInlineStartWidth: 2,
    borderInlineStartStyle: "solid",
    borderInlineStartColor: "transparent",
    lineHeight: typography.lineHeightNormal,
    color: colors.textMuted,
    textDecoration: { default: "none", ":hover": "underline" },
  },
  linkH2: {
    fontSize: "0.8125rem",
    fontWeight: typography.weightMedium,
  },
  linkH3: {
    fontSize: typography.fontSizeXs,
    fontWeight: typography.weightRegular,
    paddingInlineStart: "1.25rem",
  },
  // 現在地は色だけで示す。font-weight を変えると字幅が変わり、切り替わりのたびに
  // 折り返し位置が動いてしまう。
  linkActive: {
    color: colors.textPrimary,
    borderInlineStartColor: colors.accent,
  },
});

// 見出し id と衝突しないよう、id に使えない空白を含める。
const SCROLL_START = " start";
const SCROLL_END = " end";

/**
 * 目次のスクロール先を、先頭・末尾・見出し id のいずれかで返す。
 *
 * 最初の active なリンクが見える分だけ動かすと、ページの両端で「Contents」の見出しや
 * 末尾の項目が隠れたまま残るため、両端の項目が active なら端まで動かす。
 */
function findScrollTarget(entries: readonly TocEntry[], activeIds: ReadonlySet<string>): string {
  const first = entries.findIndex((entry) => activeIds.has(entry.id));
  // 本文は最後の見出しの section で終わるため、active がないのは最初の見出しより上にいるとき。
  if (first === -1) return SCROLL_START;

  // `rehypeSectionize` は h3 section を親 h2 section の内側にネストするため、h2 は配下の
  // h3 を読んでいる間も active のまま残る。h2 に合わせると現在の h3 が nav の可視領域から
  // 外れるので、配下に active な h3 があればそちらを選ぶ。
  let top = first;
  if (entries[first]?.depth === 2) {
    for (let i = first + 1; entries[i]?.depth === 3; i++) {
      if (activeIds.has(entries[i]!.id)) {
        top = i;
        break;
      }
    }
  }

  // 先頭の h2 とその直下の h3 が同時に見えている場合も先頭とみなす。
  if (first === 0 && top <= 1) return SCROLL_START;
  if (activeIds.has(entries.at(-1)!.id)) return SCROLL_END;
  return entries[top]!.id;
}

export function Toc({ entries, variant = "side" }: TocProps) {
  const activeIds = useTocActive(entries.map((entry) => entry.id));
  const navRef = useRef<HTMLElement>(null);

  const scrollTarget = useMemo(() => findScrollTarget(entries, activeIds), [entries, activeIds]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || typeof nav.scrollTo !== "function") return;
    if (scrollTarget === SCROLL_START) {
      nav.scrollTo({ top: 0 });
      return;
    }
    if (scrollTarget === SCROLL_END) {
      nav.scrollTo({ top: nav.scrollHeight });
      return;
    }
    const link = nav.querySelector<HTMLAnchorElement>(
      `[data-toc-id="${CSS.escape(scrollTarget)}"]`,
    );
    if (!link) return;
    // document ではなく nav だけをスクロールする。scrollIntoView はすべての祖先
    // スクロールコンテナをたどるため、sticky な列が一時的に画面外へ逸れている
    // とき nav を引き戻そうとして <html> を巻き戻してしまう — 読者にはページが
    // 先頭へ引っ張られたように見える。
    const linkRect = link.getBoundingClientRect();
    const navRect = nav.getBoundingClientRect();
    let delta = 0;
    if (linkRect.top < navRect.top) delta = linkRect.top - navRect.top;
    else if (linkRect.bottom > navRect.bottom) delta = linkRect.bottom - navRect.bottom;
    if (delta !== 0) nav.scrollBy({ top: delta });
  }, [scrollTarget]);

  // anchor ごとに handler を付けるのではなく、nav レベルで click を委譲する。
  // <nav> が mount した瞬間に listener が付くよう、コールバック ref を介して
  // 配線する。`[]` deps の `useEffect` では、最初の render が null を返し
  // (例: entries.length < 2) 後の render で <nav> が mount するケースを取り逃す:
  // 空 deps の effect は初回 commit 後 (navRef.current がまだ null のとき) に
  // 一度だけ走り、再実行されない。
  //
  // React 19 は unmount 時に ref を null で再呼び出しせず、返した cleanup を
  // 呼ぶため、すべての setup を mount 分岐に置き、listener の detach と navRef の
  // 解放は cleanup の一箇所にまとめている。
  const handleNavRef = useCallback((node: HTMLElement | null) => {
    if (!node) return;
    navRef.current = node;
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[data-toc-id]");
      if (!anchor || !node.contains(anchor)) return;
      const id = anchor.dataset["tocId"];
      if (!id) return;
      const heading = document.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
      if (!heading) return;
      event.preventDefault();
      history.replaceState(null, "", `#${id}`);
      if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: "start" });
    };
    node.addEventListener("click", onClick);
    return () => {
      node.removeEventListener("click", onClick);
      navRef.current = null;
    };
  }, []);

  if (!hasToc(entries)) return null;

  return (
    <nav ref={handleNavRef} {...stylex.props(styles.nav)} aria-label="Contents">
      {variant === "side" ? (
        <p {...stylex.props(styles.heading)} aria-hidden="true">
          Contents
        </p>
      ) : null}
      <ul {...stylex.props(styles.list)}>
        {entries.map((entry) => {
          const isActive = activeIds.has(entry.id);
          const isH3 = entry.depth === 3;
          return (
            <li key={entry.id}>
              <a
                href={`#${entry.id}`}
                data-toc-id={entry.id}
                title={entry.text}
                aria-current={isActive ? "location" : undefined}
                {...stylex.props(
                  styles.link,
                  isH3 ? styles.linkH3 : styles.linkH2,
                  isActive && styles.linkActive,
                )}
              >
                {entry.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
