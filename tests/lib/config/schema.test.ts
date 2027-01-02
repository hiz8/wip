import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { resolveConfig } from "@/lib/config/index.ts";

describe("resolveConfig", () => {
  it("content の省略時は DesignSystem/ を ds の置き場とし、Notes から除外する", () => {
    const original = process.env["VAULT_ROOT"];
    // resolveConfig は VAULT_ROOT を優先し、vaultRoot の実在も確認する
    delete process.env["VAULT_ROOT"];
    try {
      const { content } = resolveConfig(
        {
          site: { name: "Test", description: "", url: "https://example.test", locale: "ja" },
          author: { name: "Tester" },
          content: { vaultRoot: resolve(__dirname, "../../fixtures/vault") },
        },
        { loadEnv: false },
      );
      expect(content.designSystem.path).toBe("DesignSystem");
      expect(content.notes.exclude).toContain("DesignSystem/**");
    } finally {
      if (original !== undefined) process.env["VAULT_ROOT"] = original;
    }
  });
});
