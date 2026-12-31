// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ContrailSky } from "@/components/home/ContrailSky.tsx";

describe("ContrailSky", () => {
  it("飛行機雲を支援技術から隠す", () => {
    const { container } = render(<ContrailSky />);
    const trails = [...container.querySelectorAll("svg")];
    expect(trails).toHaveLength(2);
    for (const trail of trails) expect(trail.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
