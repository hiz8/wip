// Books 本文の目次規約 (docs/content-spec.md「目次のフォーマット」)。
const TOC_HEADING = /^ {0,3}##[ \t]+目次[ \t]*(?:#+[ \t]*)?$/u;
const FENCE = /^ {0,3}(`{3,}|~{3,})/u;

/**
 * 本文に `## 目次` 見出しがあるかを判定する。
 * フェンスコードブロック内の行は見出しにならないため除外する。
 */
export function hasBookToc(body: string): boolean {
  let fence: string | null = null;
  for (const line of body.split(/\r?\n/u)) {
    const m = FENCE.exec(line);
    if (fence !== null) {
      // 閉じフェンスは開きと同じ文字で、長さが開き以上である必要がある (CommonMark)
      if (m?.[1] !== undefined && m[1][0] === fence[0] && m[1].length >= fence.length) {
        fence = null;
      }
      continue;
    }
    if (m?.[1] !== undefined) {
      fence = m[1];
      continue;
    }
    if (TOC_HEADING.test(line)) return true;
  }
  return false;
}
