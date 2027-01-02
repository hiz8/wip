import { describe, expect, it } from "vitest";
import { BuildError } from "@/lib/content/errors.ts";
import { collectDesignSystem } from "@/lib/designSystem/collect.ts";
import { makeConfig } from "../../helpers/makeConfig.ts";

const load = (vault: string) => collectDesignSystem(makeConfig(vault));

describe("collectDesignSystem", () => {
  it("置き場所から dsKind を決め、非公開を除外する", async () => {
    const items = await load("vault");
    expect(items.map((i) => [i.dsKind, i.slug]).toSorted()).toEqual([
      ["components", "Tooltip"],
      ["guidelines", "guideline-a"],
      ["guidelines", "日本語 ガイドライン"],
      ["index", "index"],
      ["principles", "principles"],
    ]);
    expect(items.every((i) => i.type === "ds")).toBe(true);
  });

  it("フォルダがなければ空配列", async () => {
    // none/ は DesignSystem を持たない空の Vault
    expect(await load("ds-invalid/none")).toEqual([]);
  });

  it.each(["stray", "nested"])("%s: 置けない場所の Markdown はエラー", async (name) => {
    await expect(load(`ds-invalid/${name}`)).rejects.toThrow(
      /index\.md.*principles\.md.*guidelines\/.*components\//su,
    );
  });

  it("components/ の未登録名はエラーで、登録済みの slug を示す", async () => {
    await expect(load("ds-invalid/unregistered")).rejects.toThrow(
      /Nope.*Icon, ThemeToggle, Tooltip/su,
    );
  });

  it("非公開なら未登録名でもエラーにしない", async () => {
    expect(await load("ds-invalid/unregistered-draft")).toEqual([]);
  });

  it("フォルダ全体でファイル名が重複したらエラー", async () => {
    const error = await load("ds-invalid/dup").then(
      () => null,
      (reason: unknown) => reason,
    );
    expect(error).toBeInstanceOf(BuildError);
    const { message } = error as BuildError;
    // 収集順に依存しないよう、どちらのファイルが相手として示されてもよい
    expect(message).toMatch(
      /slug "Tooltip" collides with DesignSystem\/(components|guidelines)\/Tooltip\.md\./u,
    );
    // 種別に依存しない文言にする
    expect(message).not.toContain("Notes");
  });
});
