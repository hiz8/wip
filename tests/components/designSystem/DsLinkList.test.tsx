// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DsLinkList, DsLinkListItem } from "@/components/designSystem/DsLinkList.tsx";

describe("DsLinkList", () => {
  it("項目を list の中に並べ、リンクと説明文を表示する", () => {
    render(
      <DsLinkList>
        <DsLinkListItem summary="説明 A">
          <a href="/ds/a">A</a>
        </DsLinkListItem>
        <DsLinkListItem summary="説明 B">
          <a href="/ds/b">B</a>
        </DsLinkListItem>
      </DsLinkList>,
    );
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(within(items[0]!).getByRole("link", { name: "A" })).toHaveAttribute("href", "/ds/a");
    expect(within(items[1]!).getByRole("link", { name: "B" })).toHaveAttribute("href", "/ds/b");
    expect(within(items[0]!).getByText("説明 A")).toBeInTheDocument();
    expect(within(items[1]!).getByText("説明 B")).toBeInTheDocument();
  });

  it("項目がなければ emptyMessage を表示する", () => {
    render(<DsLinkList emptyMessage="まだありません。">{[]}</DsLinkList>);
    expect(screen.getByText("まだありません。")).toBeInTheDocument();
    expect(screen.queryByRole("list")).toBeNull();
  });
});
