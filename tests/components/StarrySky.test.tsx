// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StarrySky } from "@/components/home/StarrySky.tsx";

describe("StarrySky", () => {
  it("星を支援技術から隠す", () => {
    const { container } = render(<StarrySky />);
    const stars = [...container.querySelectorAll("span")];
    expect(stars.length).toBeGreaterThan(0);
    for (const star of stars) expect(star.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
