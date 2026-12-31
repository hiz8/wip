import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const OXLINT_BIN = resolve("node_modules/oxlint/bin/oxlint");
const OXLINT_CONFIG = resolve(".oxlintrc.json");

const VIOLATIONS = `import * as stylex from "@stylexjs/stylex";
const styles = stylex.create({
  invalidKey: { colr: "red" },
  shorthand: { margin: "1px 2px" },
  legacy: { ":hover": { color: "red" } },
  unused: { color: "red" },
});
export const used = stylex.props(styles.invalidKey, styles.shorthand, styles.legacy);
`;

interface OxlintReport {
  diagnostics: { code: string; severity: string }[];
}

describe("oxlint の StyleX ルール", () => {
  let dir = "";
  let errorCodes = new Set<string>();

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "oxlint-stylex-"));
    const file = join(dir, "violations.ts");
    writeFileSync(file, VIOLATIONS);
    const result = spawnSync(
      process.execPath,
      [OXLINT_BIN, "-c", OXLINT_CONFIG, "--format", "json", file],
      { encoding: "utf8" },
    );
    const report = JSON.parse(result.stdout) as OxlintReport;
    errorCodes = new Set(
      report.diagnostics.filter((d) => d.severity === "error").map((d) => d.code),
    );
  });

  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it.each(["valid-styles", "valid-shorthands", "no-legacy-contextual-styles", "no-unused"])(
    "%s の違反をエラーとして検出する",
    (rule) => {
      expect(errorCodes).toContain(`@stylexjs(${rule})`);
    },
  );
});
