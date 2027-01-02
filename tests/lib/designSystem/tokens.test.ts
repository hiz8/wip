import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  DS_COLOR_TOKENS,
  DS_RADIUS_TOKENS,
  DS_SHADOW_TOKENS,
  DS_SPACE_TOKENS,
  DS_TYPOGRAPHY_TOKENS,
} from "@/lib/designSystem/tokens.ts";
import { colors, radius, shadow, space, typography } from "@/styles/tokens.stylex.ts";

const readStyle = (file: string) =>
  readFileSync(resolve(import.meta.dirname, "../../../src/styles", file), "utf8");

const tokensSource = readStyle("tokens.stylex.ts");
const themeSource = readStyle("theme.stylex.ts");
const cssSources = ["code-vars.css", "callout-vars.css", "font-vars.css"].map((file) =>
  readStyle(file),
);

/** `opener` で始まる行から、同じインデントの閉じ括弧までの中身を返す。 */
function blockBody(source: string, opener: string): string {
  const lines = source.split("\n");
  const start = lines.findIndex((line) => line.trim() === opener);
  if (start < 0) throw new Error(`ブロックが見つからない: ${opener}`);
  const indent = /^\s*/u.exec(lines[start]!)![0];
  const end = lines.findIndex((line, i) => i > start && line.startsWith(`${indent}}`));
  return lines.slice(start + 1, end).join("\n");
}

type Definition = string | { default: string; dark: string };

/** `defineVars` / `createTheme` のブロックを、定義順の [名前, 値] に分解する。 */
function entries(body: string): [string, Definition][] {
  const pattern = /^ {2}(\w+):\s*(?:"([^"]*)"|\{ default: "([^"]*)", \[DARK\]: "([^"]*)" \}),$/gmu;
  const parsed = Array.from(body.matchAll(pattern), (m): [string, Definition] => [
    m[1]!,
    m[2] ?? { default: m[3]!, dark: m[4]! },
  ]);
  // 正規表現が読めない書式の定義を、検証対象から黙って落とさないための確認。
  const declared = body.match(/^ {2}\w+:/gmu) ?? [];
  if (parsed.length !== declared.length) throw new Error(`解析できない定義がある:\n${body}`);
  return parsed;
}

const definitions = (name: string) =>
  entries(blockBody(tokensSource, `export const ${name} = stylex.defineVars({`));

const themeValues = (name: string) =>
  new Map(entries(blockBody(themeSource, `export const ${name} = stylex.createTheme(colors, {`)));

// フォントスタックは CSS 側で折り返されるため、空白をまとめて比較する。
const normalize = (value: string) => value.replaceAll(/\s+/gu, " ").trim().toLowerCase();

/** `var(--x)` が指す値を、指定セレクタのブロックから引く。 */
function cssValue(reference: string, selector: string): string | undefined {
  const name = /^var\((--[\w-]+)\)$/u.exec(reference)![1]!;
  for (const source of cssSources) {
    if (!source.includes(`${name}:`)) continue;
    const declaration = new RegExp(`${name}:([^;]+);`, "u").exec(
      blockBody(source, `${selector} {`),
    );
    if (declaration) return normalize(declaration[1]!);
  }
  return undefined;
}

const LIGHT = ":root";
const DARK = '[data-theme-resolved="dark"]';

const keysOf = (vars: object) => Object.keys(vars).filter((k) => !k.startsWith("__"));

describe("デザイントークンの表示用データ", () => {
  it.each([
    ["colors", colors, DS_COLOR_TOKENS],
    ["space", space, DS_SPACE_TOKENS],
    ["radius", radius, DS_RADIUS_TOKENS],
    ["typography", typography, DS_TYPOGRAPHY_TOKENS],
    ["shadow", shadow, DS_SHADOW_TOKENS],
  ])("%s: トークン名が tokens.stylex.ts と一致する", (_, vars, data) => {
    expect(data.map((t) => t.name)).toEqual(keysOf(vars));
  });

  it("colors: light / dark の値が定義元と一致する", () => {
    const light = themeValues("lightTheme");
    const dark = themeValues("darkTheme");
    const expected = definitions("colors").map(([name, definition]) => {
      if (typeof definition !== "string") {
        return { name, light: light.get(name), dark: dark.get(name) };
      }
      if (definition.startsWith("var(")) {
        return { name, light: cssValue(definition, LIGHT), dark: cssValue(definition, DARK) };
      }
      return { name, light: definition, dark: definition };
    });
    // CSS 側の 16 進数は大文字小文字の表記が TS と異なりうるため、CSS 変数を指すトークンだけ無視する。
    const cssNames = new Set(
      definitions("colors")
        .filter(([, d]) => typeof d === "string" && d.startsWith("var("))
        .map(([name]) => name),
    );
    const actual = DS_COLOR_TOKENS.map((t) =>
      cssNames.has(t.name)
        ? { name: t.name, light: t.light.toLowerCase(), dark: t.dark.toLowerCase() }
        : t,
    );
    expect(actual).toEqual(expected);
  });

  it("colors: テーマの値が defineVars の default / dark と一致する", () => {
    const light = themeValues("lightTheme");
    const dark = themeValues("darkTheme");
    for (const [name, definition] of definitions("colors")) {
      if (typeof definition === "string") continue;
      expect({ name, default: light.get(name), dark: dark.get(name) }).toEqual({
        name,
        ...definition,
      });
    }
  });

  it.each([
    ["space", DS_SPACE_TOKENS],
    ["radius", DS_RADIUS_TOKENS],
    ["typography", DS_TYPOGRAPHY_TOKENS],
    ["shadow", DS_SHADOW_TOKENS],
  ])("%s: 値が定義元と一致する", (group, data) => {
    const expected = definitions(group).map(([name, definition]) => {
      const value = definition as string;
      return { name, value: value.startsWith("var(") ? cssValue(value, LIGHT) : value };
    });
    const actual = data.map(({ name, value }) => ({
      name,
      value: name.startsWith("font") && value.includes(",") ? normalize(value) : value,
    }));
    expect(actual).toEqual(expected);
  });
});
