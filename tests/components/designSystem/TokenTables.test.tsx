// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TOKEN_SECTIONS, TokenTables } from "@/components/designSystem/TokenTables.tsx";
import {
  DS_COLOR_TOKENS,
  DS_RADIUS_TOKENS,
  DS_SHADOW_TOKENS,
  DS_SPACE_TOKENS,
  DS_TYPOGRAPHY_TOKENS,
} from "@/lib/designSystem/tokens.ts";

// 色トークンの行にある見本の下地の値。
function swatchBases(name: string) {
  const row = screen.getByRole("rowheader", { name }).closest("tr");
  return [...(row?.querySelectorAll<HTMLElement>("[data-swatch-base]") ?? [])].map(
    (swatch) => swatch.dataset["swatchBase"],
  );
}

describe("TokenTables", () => {
  it("5 グループを見出し付きで描画する", () => {
    render(<TokenTables />);
    for (const { id, title } of TOKEN_SECTIONS) {
      expect(screen.getByRole("heading", { level: 2, name: title })).toHaveAttribute("id", id);
    }
  });

  // 目次の現在地表示は data-heading-id を持つ section を監視する (useTocActive)。
  it("各グループを目次が追跡できる section にする", () => {
    const { container } = render(<TokenTables />);
    for (const { id } of TOKEN_SECTIONS) {
      expect(container.querySelector(`section[data-heading-id="${id}"] > h2#${id}`)).not.toBeNull();
    }
  });

  it("色は light と dark の値を併記する", () => {
    render(<TokenTables />);
    const row = screen.getByRole("row", { name: /textPrimary/u });
    expect(within(row).getByText("#1C274C")).toBeInTheDocument();
    expect(within(row).getByText("#E8EAF1")).toBeInTheDocument();
  });

  it("全トークンの名前を表示する", () => {
    render(<TokenTables />);
    const tokens = [
      ...DS_COLOR_TOKENS,
      ...DS_SPACE_TOKENS,
      ...DS_RADIUS_TOKENS,
      ...DS_TYPOGRAPHY_TOKENS,
      ...DS_SHADOW_TOKENS,
    ];
    for (const { name } of tokens) {
      expect(screen.getAllByText(name).length).toBeGreaterThan(0);
    }
  });

  it("半透明の色見本は、そのテーマの下地に重ねる", () => {
    render(<TokenTables />);
    // ナビ用の色はテーマによらず navBg の上で使う
    expect(swatchBases("navIcon")).toEqual(["#091581", "#091581"]);
    expect(swatchBases("hoverBg")).toEqual(["#FBFCFE", "#1B2030"]);
    expect(swatchBases("textPrimary")).toEqual([]);
  });

  // 見本文が繰り返し索引に入ると、検索結果が見本文で埋まる。
  it("見本文は検索対象から外す", () => {
    render(<TokenTables />);
    const samples = screen.getAllByText(/あのイーハトーヴォ/u);
    expect(samples.length).toBeGreaterThan(0);
    for (const sample of samples) {
      expect(sample).toHaveAttribute("data-pagefind-ignore");
    }
  });
});
