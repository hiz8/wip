// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DetailLayout } from "@/components/layout/DetailLayout.tsx";

const HEADER = <h1>header</h1>;
const SIDE = <p>side</p>;

describe("DetailLayout", () => {
  it("hasMarginalia=false ではガター div を描画しない", () => {
    const { container } = render(
      <DetailLayout hasMarginalia={false}>
        <p data-testid="body">body</p>
      </DetailLayout>,
    );

    const ariaHiddenDivs = container.querySelectorAll('div[aria-hidden="true"]');
    expect(ariaHiddenDivs.length).toBe(0);
  });

  it("hasMarginalia=true で左右のガター div を描画する", () => {
    const { container } = render(
      <DetailLayout hasMarginalia={true}>
        <p data-testid="body">body</p>
      </DetailLayout>,
    );

    const ariaHiddenDivs = container.querySelectorAll('div[aria-hidden="true"]');
    expect(ariaHiddenDivs.length).toBe(2);
  });

  it("side がないときは side 列も data-detail-side も出さない", () => {
    const { container } = render(
      <DetailLayout hasMarginalia={true}>
        <p>body</p>
      </DetailLayout>,
    );

    expect(container.querySelector("aside")).toBeNull();
    // content.css の左ガター切り替え幅がこの属性に依存する
    expect(container.querySelector("[data-detail-side]")).toBeNull();
  });

  it("header と side を本文とは別の領域に描画する", () => {
    const { container, getByTestId } = render(
      <DetailLayout hasMarginalia={true} header={HEADER} side={SIDE}>
        <p data-testid="body">body</p>
      </DetailLayout>,
    );

    expect(container.querySelector("[data-detail-side]")).not.toBeNull();
    expect(container.querySelector("aside")?.textContent).toBe("side");
    expect(getByTestId("body").parentElement?.textContent).toBe("body");
  });
});
