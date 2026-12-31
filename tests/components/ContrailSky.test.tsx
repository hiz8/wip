// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ContrailSky } from "@/components/home/ContrailSky.tsx";

describe("ContrailSky", () => {
  it("飛行機雲を支援技術から隠す", () => {
    const { container } = render(<ContrailSky />);
    const trails = [...container.querySelectorAll("svg")];
    expect(trails).toHaveLength(2);
    for (const trail of trails) expect(trail.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it("ボタンで停止と再開を切り替える", async () => {
    const user = userEvent.setup();
    render(<ContrailSky />);
    await user.click(screen.getByRole("button", { name: "飛行機雲を止める" }));
    await user.click(screen.getByRole("button", { name: "飛行機雲を動かす" }));
    expect(screen.getByRole("button", { name: "飛行機雲を止める" })).toBeInTheDocument();
  });
});
