# `/ds` (Design System) ページ Implementation Plan

> **エージェント実行者へ:** 必須サブスキル: この計画書をタスクごとに実装するには、superpowers:subagent-driven-development（推奨）または superpowers:executing-plans を使ってください。ステップの追跡にはチェックボックス（`- [ ]`）構文を使います。

**Goal:** Vault の `DesignSystem/` フォルダと repo 内のトークン・コンポーネントをソースに、`/ds` 配下へデザインシステムのページ群 (トップ・原則・ガイドライン一覧と各ページ・トークン・コンポーネント一覧と各ページ) を追加する。

**Architecture:** `DesignSystem/` の Markdown を新しいコンテンツ種別 `ds` として収集し、既存の Markdown パイプラインでレンダリングする。Blog と同じくリンクグラフの受け手にはせず、ds ページのレンダリング時だけ ds を含む索引を使う。全ページは共通の `TreeSidebar` と `DetailLayout` を合成した `DsShell` に載せ、トークンとコンポーネントのデモは repo 内のデータ・レジストリから描画する。既存の Tree の行は `<a href>` ではなく JavaScript で遷移する行 (`data-href`) なので、プリレンダーのリンク巡回は Tree をたどれない。各ページへは、トップページの 4 つのリンクと 2 つの一覧ページの通常のリンクで到達させる。

**Tech Stack:** TypeScript (strict) / TanStack Start (SSG) / StyleX / react-aria-components / remark / Vitest / oxlint / oxfmt

**Spec:** `docs/superpowers/specs/2027-01-01-design-system-page-design.md` (レイアウトの合意済みモックはこの設計書の「レイアウト」節に文章で反映済み)

## Global Constraints

- URL の接頭辞は `/ds`。ページ名・ナビのラベルは「Design System」
- Vault のフォルダは `content.designSystem.path` (既定値 `"DesignSystem"`)。Vault の実パスをコード・テスト・ドキュメントに書かない。テストは `tests/fixtures/vault` を使う
- Vault の実データは変更しない
- 検証エラーは無条件に `BuildError` を投げる (`build.strict` は参照しない)
- `src/routes/` にはルートファイルだけを置く
- スタイルは StyleX (`docs/stylex-authoring.md` を読むこと)。`style` 属性は使わない。ブレイクポイントは各ファイル内のフラットな文字列 const にする (`AppShell.tsx` のコメント参照)
- react-aria-components を使う箇所は <https://react-aria.adobe.com/llms.txt> を参照する
- コメント・コミットメッセージは日本語。コメントは「なぜ」を書き、動作の言い換えは書かない (`CLAUDE.md`「コメント」)
- コミットは commit スキルの規約に従う。`.bashrc` や `.mcp.json` などサンドボックスのプレースホルダーは絶対にステージしない (`git add -A` を使わず、ファイル名を指定する)
- `npm run fmt` は `docs/` の Markdown も整形する。実行後に `git status` で無関係な差分を確認し、あれば `git checkout -- <file>` で戻す
- 各タスクの完了条件: `npm run typecheck`、`npm run lint`、`npm run test` がすべて通る

## Review Focus

仕様が暗に想定し、使う人に問題を起こしやすい条件。各行のテストは担当タスクに含めてある。

1. **`DesignSystem/` フォルダが存在しない** → ビルドは成功し、`/ds` と `/ds/principles` は見出しだけ、Tree に `Guidelines` フォルダは出ない (Task 3・5・6)
2. **日本語と空白を含むガイドラインのファイル名** → slug がそのまま URL になり、一覧ページのリンクからたどられてプリレンダーされ、ページを取得できる (Task 5・9・12)
3. **ds ページと同名の Note がある** → ds 本文からの `[[名前]]` は曖昧リンクの `BuildError` (`[[DesignSystem/名前]]` で回避できる)。Notes 本文からの `[[名前]]` は従来どおり Note に解決される (Task 4)
4. **Notes から ds ページへの `[[wiki-link]]`** → エラーにならずテキスト化され、ds ページにバックリンクは付かない (Task 4)
5. **`draft: true` の ds ページ** → 収集から除外され、他の ds ページからのリンクはテキスト化される。`components/` の未登録名チェックは公開ファイルだけに適用する (Task 3・4)

---

## ファイル構成

| ファイル                                                                                           | 責務                                                                                                                                                     |
| -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/ds-spec.md` (新規)                                                                           | Design System の仕様 (Blog の `docs/blog-spec.md` に相当)                                                                                                |
| `src/types/content.ts`                                                                             | `ContentType` に `"ds"`、`LinkableContentType`、`DsKind`、`DsFrontmatter`、`ContentItem.dsKind`                                                          |
| `src/lib/config/schema.ts`・`src/types/config.ts`・`site.config.ts`・`tests/helpers/makeConfig.ts` | `content.designSystem.path` と Notes 除外                                                                                                                |
| `src/lib/content/validate.ts`                                                                      | `validateDsFrontmatter`                                                                                                                                  |
| `src/lib/designSystem/paths.ts` (新規)                                                             | ds ページの URL 組み立て                                                                                                                                 |
| `src/lib/designSystem/components.ts` (新規)                                                        | コンポーネントのメタデータ (JSX・StyleX なし)                                                                                                            |
| `src/lib/designSystem/collect.ts` (新規)                                                           | `DesignSystem/` の収集と置き場所の検証                                                                                                                   |
| `src/lib/designSystem/tokens.ts` (新規)                                                            | トークンの表示用データ                                                                                                                                   |
| `src/lib/designSystem/sitemap.ts` (新規)                                                           | sitemap 用のページ一覧                                                                                                                                   |
| `src/lib/linkgraph/url.ts` (新規)・`resolve.ts`                                                    | 種別ごとのリンク先 URL、`DesignSystem/` 接頭辞                                                                                                           |
| `src/lib/tree/buildDsTree.ts` (新規)・`buildTree.ts`                                               | ds の Tree、`TreeNoteNode.href`                                                                                                                          |
| `src/server/datasets.ts`・`src/server/designSystem.ts` (新規)                                      | dataset への組み込みとサーバー関数                                                                                                                       |
| `src/components/designSystem/` (新規)                                                              | `DsShell`・`DsProse`・`TokenTables`・`DemoFrame`・`demos.tsx`                                                                                            |
| `src/routes/ds/` (新規)                                                                            | `route.tsx`・`index.tsx`・`principles.tsx`・`tokens.tsx`・`guidelines/index.tsx`・`guidelines/$slug.tsx`・`components/index.tsx`・`components/$slug.tsx` |
| `tests/fixtures/vault/DesignSystem/` (新規)                                                        | テスト用原稿                                                                                                                                             |

---

### Task 1: 仕様ドキュメントの更新

**Files:**

- Create: `docs/ds-spec.md`
- Modify: `CLAUDE.md`、`SPEC.md`、`docs/content-spec.md`、`docs/build-spec.md`、`docs/ui-spec.md`、`docs/architecture.md`

- [ ] **Step 1: `docs/ds-spec.md` を書く**

設計書の「設計」節 (URL とページ構成、Vault のフォルダ構成、frontmatter、リンク解決、レイアウト、トークンページ、コンポーネントページ、ナビ・sitemap・検索) を、仕様として現在形で書き直す。経緯や検討した代替案は書かない。`docs/blog-spec.md` の見出し構成と文体に合わせる。

- [ ] **Step 2: 既存ドキュメントに要点と参照を足す**

- `CLAUDE.md`: 「コンテンツタイプ」に Design System の 1 項目、「URL 構造」に `/ds` 系の 1 行、Notes の除外一覧に `DesignSystem/` を追加。いずれも詳細は `docs/ds-spec.md` 参照と書く
- `SPEC.md`・`docs/content-spec.md`・`docs/ui-spec.md`・`docs/architecture.md`: 各ドキュメントのコンテンツ種別・ページ一覧・ディレクトリ構成の該当箇所に 1〜3 行と参照を足す
- `docs/build-spec.md`: 設定例に `content.designSystem.path`、「リンク解決」に型接頭辞 `DesignSystem/` と「ds は ds 本文からのみ解決対象」の 1 段落を足す

- [ ] **Step 3: 整形して確認する**

Run: `npm run fmt && git status --short docs CLAUDE.md SPEC.md`
Expected: 上記ファイルと設計書・計画書以外に差分がない

- [ ] **Step 4: コミットする**

```bash
git add docs/ds-spec.md docs/superpowers/specs/2027-01-01-design-system-page-design.md docs/superpowers/plans/2027-01-02-design-system-page.md CLAUDE.md SPEC.md docs/content-spec.md docs/build-spec.md docs/ui-spec.md docs/architecture.md
git commit -m "docs: Design System ページ (/ds) の仕様を追加"
```

---

### Task 2: 型・設定・frontmatter 検証

**Files:**

- Modify: `src/types/content.ts`、`src/types/config.ts`、`src/lib/config/schema.ts`、`site.config.ts`、`tests/helpers/makeConfig.ts`、`src/lib/content/validate.ts`、`src/lib/content/index.ts`、`src/lib/content/title.ts`
- Modify (型の差し替え): `src/components/content/DetailMeta.tsx`、`src/components/common/TagChips.tsx`、`src/components/common/TagIndexList.tsx`、`src/components/layout/DetailSideColumn.tsx`、`src/components/layout/DetailShell.tsx`、`src/components/common/contentTypeLabels.ts`、`src/components/layout/TreeSidebar.tsx`
- Test: `tests/lib/content/validate.test.ts`、`tests/lib/config/` (既存の設定テストがあるファイルに追記。なければ `tests/lib/config/schema.test.ts` を作る)

**Interfaces:**

- Produces (`src/types/content.ts`):
  ```ts
  export type ContentType = "notes" | "glossary" | "books" | "blog" | "ds";
  /** タグ・バックリンク・詳細メタを持つ種別。 */
  export type LinkableContentType = "notes" | "glossary" | "books";
  export type DsKind = "index" | "principles" | "guidelines" | "components";
  export interface DsFrontmatter extends BaseFrontmatter {
    title?: string;
    order?: number;
  }
  // ContentItem に追加: type が "ds" のときだけ設定する
  dsKind?: DsKind;
  ```
- Produces: `validateDsFrontmatter(raw: Record<string, unknown>, filePath: string): DsFrontmatter` (`src/lib/content/validate.ts`、`index.ts` から再 export)
- Produces: `SiteConfigParsed["content"]["designSystem"]: { path: string }`

- [ ] **Step 1: 失敗するテストを書く**

`tests/lib/content/validate.test.ts` に追記:

```ts
describe("validateDsFrontmatter", () => {
  it("全項目が任意で、未知のキーは無視する", () => {
    expect(validateDsFrontmatter({}, "DesignSystem/index.md")).toEqual({});
    const fm = validateDsFrontmatter(
      {
        title: "T",
        summary: "S",
        order: "2",
        updated: "2026-05-24",
        tags: [],
        featured: false,
        created: "2026-05-24",
      },
      "DesignSystem/guidelines/a.md",
    );
    expect(fm.title).toBe("T");
    expect(fm.summary).toBe("S");
    expect(fm.order).toBe(2);
    expect(fm.updated).toBe("2026-05-24");
  });
  it("draft: true は status: draft になる", () => {
    expect(validateDsFrontmatter({ draft: true }, "x.md").status).toBe("draft");
  });
  it("draft と status の併記、数値でない order はエラー", () => {
    expect(() => validateDsFrontmatter({ draft: true, status: "draft" }, "x.md")).toThrow(
      BuildError,
    );
    expect(() => validateDsFrontmatter({ order: "abc" }, "x.md")).toThrow(BuildError);
  });
});
```

設定のテスト: `resolveConfig` に `content: { vaultRoot: "/v" }` だけを渡した結果について、`content.designSystem.path` が `"DesignSystem"`、`content.notes.exclude` が `"DesignSystem/**"` を含むこと。

- [ ] **Step 2: 失敗を確認する**

Run: `npm run test -- tests/lib/content/validate.test.ts`
Expected: FAIL (`validateDsFrontmatter` が未定義)

- [ ] **Step 3: 実装する**

- `validateDsFrontmatter`: 既存の `resolveDraft` → `stripNulls` → zod の流れに合わせる。スキーマは `status`・`title`・`summary`・`updated` (既存の `isoDateString`)・`order` (数値文字列を数値へ正規化。`yearNumber` と同じ前処理で、整数に限らない)。`z.object` の既定どおり未知のキーは落とす
- `schema.ts`: `designSystemContentSchema = z.object({ path: z.string().default("DesignSystem") })` を `contentSchema` に `designSystem: ….prefault({})` で追加。`notesContentSchema.exclude` の既定値に `"DesignSystem/**"` を追加
- `site.config.ts`: `content.notes.exclude` に `"DesignSystem/**"`、`content.designSystem: { path: "DesignSystem" }` を追加。`makeConfig.ts` も同様
- `ContentType` に `"ds"` を足すと型エラーになる箇所を直す:
  - `Exclude<ContentType, "blog">` の 5 箇所はすべて `LinkableContentType` に置き換える
  - `CONTENT_TYPE_LABELS.ds = "Design System"`
  - `TreeSidebar` の `COPY.ds = { ariaLabel: "Design System", searchPlaceholder: "Filter…", searchAriaLabel: "Filter design system", emptyMessage: "No pages match." }`
  - `title.ts` の `TITLE_FIELD.ds = (fm) => (fm as DsFrontmatter).title`
  - ほかに `npm run typecheck` が指摘する網羅チェックがあれば、ds が到達しない箇所は到達しない理由をコメントに書いて分岐を足す

- [ ] **Step 4: 通ることを確認する**

Run: `npm run typecheck && npm run lint && npm run test`
Expected: すべて PASS

- [ ] **Step 5: コミットする**

```bash
git add src/types src/lib/config src/lib/content site.config.ts tests/helpers/makeConfig.ts tests/lib src/components
git commit -m "feat: Design System 用のコンテンツ種別と設定を追加"
```

---

### Task 3: `DesignSystem/` の収集と置き場所の検証

**Files:**

- Create: `src/lib/designSystem/components.ts`、`src/lib/designSystem/collect.ts`
- Create: `tests/fixtures/vault/DesignSystem/` 以下の原稿、`tests/fixtures/ds-invalid/` 以下の検証用 Vault
- Test: `tests/lib/designSystem/collect.test.ts`

**Interfaces:**

- Consumes: `validateDsFrontmatter`、`collectMarkdownFiles`、`parseMarkdownFile`、`deriveSlug`、`assertUniqueSlugs`、`isPublished`
- Produces (`components.ts`):
  ```ts
  export interface DsComponentMeta { slug: string; name: string; summary: string }
  export const DS_COMPONENTS: readonly DsComponentMeta[];
  ```
  内容 (この順):
  | slug / name   | summary                                       |
  | ------------- | --------------------------------------------- |
  | `Icon`        | サイト共通のアイコンセット。                  |
  | `ThemeToggle` | ライト / ダーク / OS 追従を切り替えるボタン。 |
  | `Tooltip`     | アイコンボタンなどの補足ラベル。              |
- Produces (`collect.ts`):

  ```ts
  export type DsContentItem = ContentItem<DsFrontmatter> & { dsKind: DsKind };
  export function collectDesignSystem(config: SiteConfigParsed): Promise<DsContentItem[]>;
  ```

- [ ] **Step 1: fixtures を作る**

`tests/fixtures/vault/DesignSystem/`:

| ファイル                            | 内容                                                                                                                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `index.md`                          | frontmatter なし。本文 `このサイトのデザインシステム。`                                                                                                                        |
| `principles.md`                     | `title: デザイン原則`、`summary: 原則の要約`。本文に `## 原則 1` と `[[guideline-a]]`                                                                                          |
| `guidelines/guideline-a.md`         | `title: ガイドライン A`、`order: 2`、`updated: 2026-05-24`。本文に `## 節 1`、`### 小節`、脚注 `[^1]`、`[[note-a]]`、`[[Tooltip]]`、`[[ds-draft]]`、`![[日本語 ガイドライン]]` |
| `guidelines/日本語 ガイドライン.md` | `order: 1`。本文 `日本語ファイル名の本文。`                                                                                                                                    |
| `guidelines/ds-draft.md`            | `draft: true`                                                                                                                                                                  |
| `components/Tooltip.md`             | 本文 `## 使いどころ` と `[[guideline-a]]`                                                                                                                                      |

`tests/fixtures/ds-invalid/` に、検証ごとの最小 Vault を置く: `stray/DesignSystem/memo.md` (直下の未知ファイル)、`nested/DesignSystem/guidelines/sub/a.md` (孫フォルダ)、`unregistered/DesignSystem/components/Nope.md` (未登録)、`unregistered-draft/DesignSystem/components/Nope.md` (`draft: true`)、`dup/DesignSystem/guidelines/Tooltip.md` と `dup/DesignSystem/components/Tooltip.md` (重複)。

- [ ] **Step 2: 失敗するテストを書く**

```ts
const load = (vault: string) => collectDesignSystem(makeConfig(vault));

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
  expect(await load("ds-invalid/none")).toEqual([]); // none/ は DesignSystem を持たない空の Vault
});
it.each(["stray", "nested"])("%s: 置けない場所の Markdown はエラー", async (name) => {
  await expect(load(`ds-invalid/${name}`)).rejects.toThrow(
    /index\.md.*principles\.md.*guidelines\/.*components\//s,
  );
});
it("components/ の未登録名はエラーで、登録済みの slug を示す", async () => {
  await expect(load("ds-invalid/unregistered")).rejects.toThrow(
    /Nope.*Icon, ThemeToggle, Tooltip/s,
  );
});
it("非公開なら未登録名でもエラーにしない", async () => {
  expect(await load("ds-invalid/unregistered-draft")).toEqual([]);
});
it("フォルダ全体でファイル名が重複したらエラー", async () => {
  await expect(load("ds-invalid/dup")).rejects.toThrow(BuildError);
});
```

`ds-invalid/none/` には空ディレクトリを保つための `.gitkeep` を置く。

- [ ] **Step 3: 失敗を確認する**

Run: `npm run test -- tests/lib/designSystem/collect.test.ts`
Expected: FAIL (モジュールが存在しない)

- [ ] **Step 4: `collectDesignSystem` を実装する**

- ds フォルダ (`resolve(vaultRoot, content.designSystem.path)`) が存在しなければ `[]`
- `collectMarkdownFiles` で列挙し、ds フォルダからの相対パスで分類する: `index.md` → `index`、`principles.md` → `principles`、`guidelines/<名前>.md` → `guidelines`、`components/<名前>.md` → `components`。それ以外は `BuildError` (category `"config"`、`filePath` 付き)。メッセージは置ける 4 か所 (`index.md`、`principles.md`、`guidelines/*.md`、`components/*.md`) を列挙する
- frontmatter を検証し、非公開を除外してから、`components` の slug が `DS_COMPONENTS` にあるか検査する。なければ `BuildError` (category `"config"`)。メッセージに登録済みの slug を `, ` 区切りで含める
- `type: "ds"`、`slug: deriveSlug(filePath)`、`dsKind` を設定し、最後に `assertUniqueSlugs`

- [ ] **Step 5: 通ることを確認してコミットする**

Run: `npm run typecheck && npm run lint && npm run test`
Expected: すべて PASS。既存の Notes 系テストの件数が変わっていないこと (fixtures の `DesignSystem/` が Notes に混入していない)

```bash
git add src/lib/designSystem tests/lib/designSystem tests/fixtures/vault/DesignSystem tests/fixtures/ds-invalid
git commit -m "feat: DesignSystem フォルダの収集と置き場所の検証を追加"
```

---

### Task 4: リンク先 URL と ds のリンク解決

**Files:**

- Create: `src/lib/designSystem/paths.ts`、`src/lib/linkgraph/url.ts`
- Modify: `src/lib/linkgraph/resolve.ts`、`src/lib/markdown/plugins/wiki-link.ts`、`src/lib/markdown/plugins/embed.ts`、`src/lib/markdown/pipeline.ts`
- Test: `tests/lib/designSystem/paths.test.ts`、`tests/lib/linkgraph/resolve.test.ts`、`tests/lib/markdown/pipeline.test.ts`

**Interfaces:**

- Produces (`paths.ts`): `dsPagePath(kind: DsKind, slug: string): string`
  - `index` → `/ds`、`principles` → `/ds/principles`、`guidelines` → `/ds/guidelines/${slug}`、`components` → `/ds/components/${slug}`
- Produces (`url.ts`): `contentItemUrl(item: ContentItem): string` — `type === "ds"` なら `dsPagePath(item.dsKind, item.slug)` (`dsKind` 未設定は `BuildError`)、それ以外は `/${item.type}/${item.slug}`
- Produces: `renderContentDrafts` が返す draft に、入力 item の `dsKind` を引き継ぐ

- [ ] **Step 1: 失敗するテストを書く**

`paths.test.ts`: 上の 4 対応をそのまま検証する (slug は `"日本語 ガイドライン"` を含める)。

`resolve.test.ts` に追記 (既存のテスト用 item 生成ヘルパーに合わせる):

```ts
it("DesignSystem/ 接頭辞で ds を直接指せる", () => {
  const index = buildContentIndex([note("same"), dsItem("same", "guidelines")]);
  expect(
    resolveLinkTarget(index, { fromFilePath: "x.md", rawTarget: "DesignSystem/same" })?.type,
  ).toBe("ds");
  expect(() => resolveLinkTarget(index, { fromFilePath: "x.md", rawTarget: "same" })).toThrow(
    /DesignSystem\/same/,
  );
});
```

`pipeline.test.ts` に追記。Notes 2 件 (`note-a`、`same`) と ds 3 件 (`guidelines/g1`、`guidelines/same`、`principles`) を in-memory で作り、`notesIndex = buildContentIndex(notes)`、`dsIndex = buildContentIndex([...notes, ...ds])` とする:

```ts
it("ds 本文からは Notes と ds の両方へリンクできる", async () => {
  // g1 の本文: "[[note-a]] [[principles]] [[DesignSystem/same]]"
  const [g1] = await renderContentDrafts({
    items: dsItems,
    config,
    index: dsIndex,
    pickTitle: () => "",
  });
  expect(g1.html).toContain('href="/notes/note-a"');
  expect(g1.html).toContain('href="/ds/principles"');
  expect(g1.html).toContain('href="/ds/guidelines/same"');
  expect(g1.dsKind).toBe("guidelines");
});
it("ds 本文から同名の Note と衝突する名前を接頭辞なしで指すとエラー", async () => {
  // 本文 "[[same]]" の ds item を dsIndex でレンダリング
  await expect(render(dsWithBareSame, dsIndex)).rejects.toThrow(BuildError);
});
it("Notes 本文から ds ページへの wiki-link はテキストになり、同名 Note は従来どおり解決される", async () => {
  // note-a の本文: "[[g1]] [[same]]" を notesIndex でレンダリング
  const [noteA] = await render(notes, notesIndex);
  expect(noteA.html).not.toContain("/ds/");
  expect(noteA.html).toContain("g1");
  expect(noteA.html).toContain('href="/notes/same"');
});
it("索引にない (非公開の) ds ページへのリンクはテキストになる", async () => {
  // 本文 "[[ds-draft]]" を dsIndex でレンダリング → <a> が生成されない
});
it("同じ slug の Note と ds ページがあっても、Embed は解決先の種別の本文だけを使う", async () => {
  // ds の g1 本文 "![[Notes/same]]" を dsIndex でレンダリング。ds 側の same の本文 ("DS-SAME-BODY") が
  // 展開されず、Note へのリンク (href="/notes/same") を含む段落になること
  // ds の same 本文 "![[Notes/same]]" は自己 Embed ではないので、Circular embed エラーにならないこと
});
it("ds 同士の Embed は本文を展開し、Source リンクは ds の URL になる", async () => {
  // g1 の本文に "![[principles]]" → html に principles の本文と href="/ds/principles"
});
```

- [ ] **Step 2: 失敗を確認する**

Run: `npm run test -- tests/lib/designSystem/paths.test.ts tests/lib/linkgraph tests/lib/markdown/pipeline.test.ts`
Expected: FAIL

- [ ] **Step 3: 実装する**

- `resolve.ts`: `TYPE_PREFIXES` に `designsystem: "ds"` を追加。曖昧リンクのエラーメッセージは、候補の種別ごとに接頭辞の例を作る (`notes` → `Notes/`、`glossary` → `Glossary/`、`books` → `Books/`、`ds` → `DesignSystem/`)。候補にない種別の接頭辞は出さない
- `wiki-link.ts` と `embed.ts` の `` `/${resolved.type}/${resolved.item.slug}` `` (計 3 か所) を `contentItemUrl(resolved.item)` に置き換える
- `embed.ts`: 本文の取得と自己 Embed の判定を、slug だけでなく種別も含めて行う。`EmbedContext` に `fromType: ContentType` を足し、`parsedBodies` のキーを `${type}/${slug}` にする (`pipeline.ts` の `bodiesForEmbed` による slug への畳み直しをやめ、種別付きのマップをそのまま渡す)。`tests/lib/markdown/embed.test.ts` の既存テストは新しいキーと `fromType` に合わせて直す
- `pipeline.ts`: `drafts.push` で `item.dsKind` が定義されていれば引き継ぐ (`exactOptionalPropertyTypes` のため、未定義のときはキーごと省く)

- [ ] **Step 4: 通ることを確認してコミットする**

Run: `npm run typecheck && npm run lint && npm run test`
Expected: すべて PASS

```bash
git add src/lib/designSystem/paths.ts src/lib/linkgraph src/lib/markdown tests/lib
git commit -m "feat: Design System ページへのリンク解決と URL 組み立てを追加"
```

---

### Task 5: dataset への組み込みとサーバー関数

**Files:**

- Modify: `src/server/datasets.ts`、`src/lib/markdown/pipeline.ts` (`pickDsTitle` の追加)
- Create: `src/server/designSystem.ts`
- Test: `tests/server/designSystem.test.ts`

**Interfaces:**

- Consumes: `collectDesignSystem`、`renderContentDrafts`、`buildContentIndex`、`DS_COMPONENTS`
- Produces (`datasets.ts`):
  ```ts
  export type RenderedDsPage = RenderedItemDraft<DsFrontmatter> & { dsKind: DsKind };
  // SiteDataset に追加。guidelines → order 昇順 (未指定は後ろ)、同順は title の localeCompare("ja")
  designSystem: {
    index: RenderedDsPage | null;
    principles: RenderedDsPage | null;
    guidelines: RenderedDsPage[];
    componentDocs: Map<string, RenderedDsPage>; // key は slug
  };
  ```
- Produces (`pipeline.ts`): `pickDsTitle(item: ContentItem<DsFrontmatter>): string` — frontmatter の `title` (trim して空でなければ)。なければ `index` は `"Design System"`、`principles` は `"Principles"`、それ以外は slug
- Produces (`designSystem.ts`、すべて `createServerFn({ method: "GET" }).middleware([staticFunctionMiddleware])`。`sitePages.ts` と同じ作り):

  ```ts
  export interface DsPageDto {
    slug: string; title: string; summary: string | null;
    html: string; toc: TocEntry[]; footnotes: FootnoteEntry[]; callouts: CalloutEntry[];
  }
  export const getDsStaticPageData: (o: { data: { page: "index" | "principles" } }) => Promise<DsPageDto | null>;
  export const getDsGuidelineData: (o: { data: { slug: string } }) => Promise<DsPageDto | null>;
  export const getDsComponentDocData: (o: { data: { slug: string } }) => Promise<DsPageDto | null>;
  /** 一覧ページ用。表示順に並べ済み */
  export const getDsGuidelineListData: () => Promise<{ slug: string; title: string; summary: string | null }[]>;
  ```

  サーバー関数の中身は、テストしやすいよう同じファイルの純粋関数 `projectDsPage(page: RenderedDsPage | null | undefined): DsPageDto | null` に寄せる

- [ ] **Step 1: 失敗するテストを書く**

`tests/server/sitePages.test.ts` と同じ方法 (fixtures の Vault で `getSiteDataset`) で:

```ts
it("ds ページをレンダリングし、種類ごとに仕分ける", async () => {
  const { designSystem: ds } = await loadDataset();
  expect(ds.index?.html).toContain("このサイトのデザインシステム。");
  expect(ds.principles?.title).toBe("デザイン原則");
  expect(ds.guidelines.map((g) => g.slug)).toEqual(["日本語 ガイドライン", "guideline-a"]); // order 1 → 2
  expect([...ds.componentDocs.keys()]).toEqual(["Tooltip"]);
});
it("ガイドラインの本文を Notes と同様に処理する", async () => {
  const a = (await loadDataset()).designSystem.guidelines.find((g) => g.slug === "guideline-a")!;
  expect(a.html).toContain('href="/notes/note-a"');
  expect(a.html).toContain('href="/ds/components/Tooltip"');
  expect(a.html).not.toContain('ds-draft"'); // 非公開へのリンクは <a> にならない
  expect(a.html).toContain("日本語ファイル名の本文。"); // ds 同士の Embed は展開される
  expect(a.toc.map((t) => t.text)).toEqual(["節 1", "小節"]);
  expect(a.footnotes).toHaveLength(1);
});
it("ds ページは Notes のバックリンクに現れない", async () => {
  const noteA = (await loadDataset()).bySlug.notes.get("note-a")!;
  expect(noteA.incomingLinks.some((l) => l.type === "ds")).toBe(false);
});
it("DesignSystem フォルダがなくてもビルドでき、全項目が空になる", async () => {
  const { designSystem: ds } = await loadDataset({ designSystem: { path: "NoSuchFolder" } });
  expect(ds).toEqual({ index: null, principles: null, guidelines: [], componentDocs: new Map() });
});
it("projectDsPage: null は null、summary がなければ null を返す", () => {
  expect(projectDsPage(null)).toBeNull();
});
it("日本語と空白を含む slug でガイドラインを引ける", async () => {
  const { designSystem: ds } = await loadDataset();
  expect(projectDsPage(ds.guidelines.find((g) => g.slug === "日本語 ガイドライン"))?.title).toBe(
    "日本語 ガイドライン",
  );
});
```

- [ ] **Step 2: 失敗を確認する**

Run: `npm run test -- tests/server/designSystem.test.ts`
Expected: FAIL

- [ ] **Step 3: `datasets.ts` に組み込む**

- `collectDesignSystem(config)` を他の収集と並行して呼ぶ
- `dsIndex = buildContentIndex([...allItems, ...dsItems])` を作り、ds の全 item を 1 回の `renderContentDrafts` (`index: dsIndex`、`pickTitle: pickDsTitle`) でレンダリングする。Notes / Glossary / Books / Blog / `_site` のレンダリングは従来の `index` のまま変えない。ds の draft は `buildBacklinks` に渡さない
- ds ページの `images` を `computeImageArtifacts` の対象に加え、`html` に `rewriteHtml` を適用する
- 既存の「Blog はリンクグラフに参加しない」のコメントにならい、ds を分ける理由をコメントに書く

- [ ] **Step 4: `designSystem.ts` を実装する**

Tree を返すサーバー関数 (`getDsTreeData`) は Task 6 で追加する。このタスクでは作らない。

- [ ] **Step 5: 通ることを確認してコミットする**

Run: `npm run typecheck && npm run lint && npm run test`
Expected: すべて PASS

```bash
git add src/server src/lib/markdown/pipeline.ts tests/server/designSystem.test.ts
git commit -m "feat: Design System ページを dataset とサーバー関数に組み込む"
```

---

### Task 6: ds の Tree

**Files:**

- Create: `src/lib/tree/buildDsTree.ts`
- Modify: `src/lib/tree/buildTree.ts` (`TreeNoteNode.href`)、`src/components/tree/ContentTree.tsx`、`src/server/designSystem.ts`
- Test: `tests/lib/tree/buildDsTree.test.ts`、`tests/components/TreeSidebar.test.tsx`

**Interfaces:**

- Produces (`buildTree.ts`): `TreeNoteNode` に `href?: string` (指定時は `/${contentType}/${slug}` の代わりにリンク先として使う)
- Produces (`TreeSidebar.tsx`): props に `defaultExpandAll?: boolean` を追加。`true` のとき、初期表示で全フォルダを展開する (既定は従来どおり現在地の親フォルダだけ)。ds はページ数が少なく、合意済みのモックでも全ページで両フォルダが開いているため、`DsShell` は `true` を渡す
- Produces (`buildDsTree.ts`):
  ```ts
  export const DS_TREE_SLUG = {
    overview: "overview",
    principles: "principles",
    tokens: "tokens",
  } as const;
  export const dsGuidelineTreeSlug = (slug: string) => `guidelines/${slug}`;
  export const dsComponentTreeSlug = (slug: string) => `components/${slug}`;
  export function buildDsTree(input: {
    guidelines: readonly { slug: string; title: string }[]; // 表示順に並べ済み
    components: readonly DsComponentMeta[];
  }): TreeNode[];
  ```
- Produces (`designSystem.ts`): `getDsTreeData` (dataset の `guidelines` と `DS_COMPONENTS` から `buildDsTree` を呼ぶ)

- [ ] **Step 1: 失敗するテストを書く**

```ts
it("Overview / Principles / Guidelines / Tokens / Components の順に並べる", () => {
  const tree = buildDsTree({
    guidelines: [
      { slug: "日本語 ガイドライン", title: "日本語 ガイドライン" },
      { slug: "guideline-a", title: "ガイドライン A" },
    ],
    components: [{ slug: "Icon", name: "Icon", summary: "" }],
  });
  expect(
    tree.map((n) => (n.kind === "folder" ? `folder:${n.name}` : `${n.title}→${n.href}`)),
  ).toEqual([
    "Overview→/ds",
    "Principles→/ds/principles",
    "folder:Guidelines",
    "Tokens→/ds/tokens",
    "folder:Components",
  ]);
  const guidelines = tree[2] as TreeFolderNode;
  expect(guidelines.children).toMatchObject([
    {
      kind: "note",
      slug: "guidelines/日本語 ガイドライン",
      href: "/ds/guidelines/日本語 ガイドライン",
    },
    {
      kind: "note",
      slug: "guidelines/guideline-a",
      title: "ガイドライン A",
      href: "/ds/guidelines/guideline-a",
    },
  ]);
  expect((tree[4] as TreeFolderNode).children).toMatchObject([
    { slug: "components/Icon", title: "Icon", href: "/ds/components/Icon" },
  ]);
});
it("ガイドラインが 0 件なら Guidelines フォルダを出さない", () => {
  const tree = buildDsTree({ guidelines: [], components: [] });
  expect(tree.some((n) => n.kind === "folder" && n.name === "Guidelines")).toBe(false);
});
it("node の id は一意", () => {
  /* 全 node の id を集めて Set のサイズと比較 */
});
it("findFolderAncestors で現在地の親フォルダを引ける", () => {
  expect(findFolderAncestors(tree, "guidelines/guideline-a")).toEqual(["folder:guidelines"]);
});
```

`TreeSidebar.test.tsx` に追記: (1) `href` を持つ note node を `treeKind="ds"` で描画し、その行の `data-href` が node の `href` であること、`activeSlug` に一致する行が選択表示になること (既存テストの検証方法に合わせる)。(2) `defaultExpandAll` を付けると、`activeSlug` が最上位の葉でも両フォルダの子が描画されること。付けなければ描画されないこと。

- [ ] **Step 2: 失敗を確認する**

Run: `npm run test -- tests/lib/tree/buildDsTree.test.ts tests/components/TreeSidebar.test.tsx`
Expected: FAIL

- [ ] **Step 3: 実装する**

- node の `id`: 葉は `ds:${slug}`、フォルダは `folder:guidelines`・`folder:components`。`path` は slug と同じ値
- リンク先は `dsPagePath` で組み立てる (Tokens だけは定数 `/ds/tokens`)
- 並べ替えはしない (`buildTree.ts` の `sortNodes` を通さない)
- `ContentTree` の `NoteItem`: `href={node.href ?? `/${contentType}/${node.slug}`}`

- [ ] **Step 4: 通ることを確認してコミットする**

Run: `npm run typecheck && npm run lint && npm run test`
Expected: すべて PASS

```bash
git add src/lib/tree src/components/tree src/components/layout/TreeSidebar.tsx src/server/designSystem.ts tests/lib/tree tests/components/TreeSidebar.test.tsx
git commit -m "feat: Design System 用の Tree を追加"
```

---

### Task 7: トークンの表示用データ

**Files:**

- Create: `src/lib/designSystem/tokens.ts`
- Test: `tests/lib/designSystem/tokens.test.ts`

**Interfaces:**

- Produces:

  ```ts
  export interface DsColorToken { name: string; light: string; dark: string }
  export interface DsScaleToken { name: string; value: string }
  export const DS_COLOR_TOKENS: readonly DsColorToken[];
  export const DS_SPACE_TOKENS: readonly DsScaleToken[];
  export const DS_RADIUS_TOKENS: readonly DsScaleToken[];
  export const DS_TYPOGRAPHY_TOKENS: readonly DsScaleToken[];
  export const DS_SHADOW_TOKENS: readonly DsScaleToken[];
  ```

  `name` は `tokens.stylex.ts` のキー名、並びは定義順。値の出どころ:
  - テーマで変わる色: `theme.stylex.ts` の `lightTheme` / `darkTheme` の値
  - テーマで変わらない色 (`nav*`): `tokens.stylex.ts` の値を `light`・`dark` の両方に入れる
  - CSS 変数を指す色 (`codeBg`・`codeBorder`・`callout*Bg`): `src/styles/code-vars.css`・`callout-vars.css` の light (`:root`) と dark (`[data-theme-resolved="dark"]`) の値
  - `typography` のフォント系 (`fontSans` など): `font-vars.css` のフォントスタック文字列

- [ ] **Step 1: 失敗するテストを書く**

```ts
import { colors, radius, shadow, space, typography } from "@/styles/tokens.stylex.ts";

const keysOf = (vars: object) => Object.keys(vars).filter((k) => !k.startsWith("__"));

it.each([
  ["colors", colors, DS_COLOR_TOKENS],
  ["space", space, DS_SPACE_TOKENS],
  ["radius", radius, DS_RADIUS_TOKENS],
  ["typography", typography, DS_TYPOGRAPHY_TOKENS],
  ["shadow", shadow, DS_SHADOW_TOKENS],
])("%s: トークン名が tokens.stylex.ts と一致する", (_, vars, data) => {
  expect(data.map((t) => t.name)).toEqual(keysOf(vars));
});
```

値の一致は、ソースのテキストを読んで検証する (`readFileSync`):

- `lightTheme` / `darkTheme` のブロックに `` `${name}: "${light}"` `` / `` `${name}: "${dark}"` `` が現れること (テーマで変わる色)
- `tokens.stylex.ts` に `` `${name}: "${value}"` `` が現れること (`space`・`radius`・`shadow`、`typography` のうち `var(--…)` でないもの、`nav*`)
- CSS 変数を指すトークンは、対応する `*-vars.css` に値が (大文字小文字を無視して) 現れること

`keysOf` が期待どおりに動かない場合 (Vitest 上の StyleX 変換でキーが得られない場合) は、名前の一致も `tokens.stylex.ts` のソースを `defineVars({` ブロックごとに正規表現で読む方法に切り替える。その場合は、切り替えた理由をテストのコメントに書く。

- [ ] **Step 2: 失敗を確認する**

Run: `npm run test -- tests/lib/designSystem/tokens.test.ts`
Expected: FAIL

- [ ] **Step 3: `tokens.ts` を書き、通ることを確認してコミットする**

Run: `npm run typecheck && npm run lint && npm run test`
Expected: すべて PASS

```bash
git add src/lib/designSystem/tokens.ts tests/lib/designSystem/tokens.test.ts
git commit -m "feat: デザイントークンの表示用データを追加"
```

---

### Task 8: sitemap とナビ

**Files:**

- Create: `src/lib/designSystem/sitemap.ts`
- Modify: `src/lib/feed/sitemap.ts`、`scripts/post-build.ts`、`src/components/layout/navSections.tsx`
- Test: `tests/lib/designSystem/sitemap.test.ts`、`tests/lib/feed/sitemap.test.ts`、ナビの既存テスト (`tests/components/NavOverflowMenu.test.tsx` など、`MENU_NAV_SECTIONS` の件数や末尾を検証している箇所)

**Interfaces:**

- Produces (`designSystem/sitemap.ts`、JSX・StyleX を import しない。`post-build.ts` が `tsx` で直接読むため):
  ```ts
  export interface DsSitemapPage {
    path: string;
    lastmod?: string;
  }
  export function buildDsSitemapPages(input: {
    index: { updated?: string } | null;
    principles: { updated?: string } | null;
    guidelines: readonly { slug: string; updated?: string }[];
    componentDocs: ReadonlyMap<string, { updated?: string }>;
    components: readonly DsComponentMeta[];
  }): DsSitemapPage[];
  ```
  出力順: `/ds`、`/ds/principles`、`/ds/guidelines`、各ガイドライン、`/ds/tokens`、`/ds/components`、各コンポーネント。`lastmod` は対応する Markdown の `updated` があるときだけ付ける (原稿がなくても、ガイドラインが 0 件でも、固定の 5 ページは出力する)
- Produces (`feed/sitemap.ts`): `SitemapInput` に `dsPages: ReadonlyArray<DsSitemapPage>` を追加し、Blog ページの後ろに出力する
- Produces (`navSections.tsx`): `MenuNavSection["to"]` に `"/ds"` を追加。`MENU_NAV_SECTIONS` の末尾に `{ to: "/ds", label: "Design System", isActive: sectionActive("/ds") }`

- [ ] **Step 1: 失敗するテストを書く**

```ts
it("ds のページを順に列挙し、updated があれば lastmod を付ける", () => {
  expect(
    buildDsSitemapPages({
      index: null,
      principles: { updated: "2026-01-02" },
      guidelines: [{ slug: "guideline-a", updated: "2026-05-24" }, { slug: "b" }],
      componentDocs: new Map([["Tooltip", { updated: "2026-06-01" }]]),
      components: [
        { slug: "Icon", name: "Icon", summary: "" },
        { slug: "Tooltip", name: "Tooltip", summary: "" },
      ],
    }),
  ).toEqual([
    { path: "/ds" },
    { path: "/ds/principles", lastmod: "2026-01-02" },
    { path: "/ds/guidelines" },
    { path: "/ds/guidelines/guideline-a", lastmod: "2026-05-24" },
    { path: "/ds/guidelines/b" },
    { path: "/ds/tokens" },
    { path: "/ds/components" },
    { path: "/ds/components/Icon" },
    { path: "/ds/components/Tooltip", lastmod: "2026-06-01" },
  ]);
});
```

`feed/sitemap.test.ts`: `dsPages: [{ path: "/ds" }]` を渡すと `https://…/ds` の entry が含まれること。既存テストの入力には `dsPages: []` を足す。

ナビ: `MENU_NAV_SECTIONS.at(-1)` が `to: "/ds"`・`label: "Design System"` で、`isActive("/ds/tokens")` が `true`、`isActive("/dsx")` が `false` であること。

- [ ] **Step 2: 失敗を確認 → 実装 → 通ることを確認する**

`post-build.ts` の `writeSitemap` は `dataset.designSystem` と `DS_COMPONENTS` から `buildDsSitemapPages` を呼ぶ。

Run: `npm run typecheck && npm run lint && npm run test`
Expected: すべて PASS

- [ ] **Step 3: コミットする**

```bash
git add src/lib/designSystem/sitemap.ts src/lib/feed/sitemap.ts scripts/post-build.ts src/components/layout/navSections.tsx tests
git commit -m "feat: Design System を sitemap とナビに追加"
```

---

### Task 9: レイアウトと Vault 由来のページ (トップ・原則・ガイドライン一覧・各ガイドライン)

**Files:**

- Create: `src/components/designSystem/DsShell.tsx`、`DsProse.tsx`、`DsLinkList.tsx`、`src/components/common/PageHeading.tsx`
- Create: `src/routes/ds/route.tsx`、`index.tsx`、`principles.tsx`、`guidelines/index.tsx`、`guidelines/$slug.tsx`
- Modify: `src/components/common/Breadcrumb.tsx`、`src/components/layout/DetailSideColumn.tsx`、`src/components/site/SitePageView.tsx`
- Test: `tests/components/designSystem/DsShell.test.tsx`、`tests/components/designSystem/DsLinkList.test.tsx`、`tests/components/Breadcrumb.test.tsx`

**Interfaces:**

- Consumes: `getDsTreeData`、`getDsStaticPageData`、`getDsGuidelineData`、`getDsGuidelineListData`、`DS_TREE_SLUG`、`dsGuidelineTreeSlug`
- Produces (`Breadcrumb.tsx`): `CrumbRootTo` に `"/ds"`、`CrumbMiddleTo` に `"/ds/guidelines"`・`"/ds/components"` を追加
- Produces (`DetailSideColumn.tsx`): `backlinks`・`type`・`meta` を任意にする。`backlinks` 未指定は空扱い、メタ情報は `type` と `meta` の両方があるときだけ描画する
- Produces:
  ```ts
  // DsShell.tsx — ds 全ページ共通の枠
  interface DsShellProps {
    activeSlug: string | null; // Tree の選択行 (DS_TREE_SLUG.* / dsGuidelineTreeSlug() / dsComponentTreeSlug())。一覧ページは null
    crumb: { middle?: { label: string; to: "/ds/guidelines" | "/ds/components" }; current: string };
    title: string; // <h1>
    lead?: string | null; // 見出し直下の補足文 (コンポーネントの summary など)
    toc: readonly TocEntry[];
    hasMarginalia: boolean;
    children: ReactNode;
  }
  export function DsShell(props: DsShellProps): JSX.Element;

  // DsProse.tsx — Vault 由来の本文 + 脚注
  export function DsProse(props: { page: DsPageDto | null }): JSX.Element | null;

  // DsLinkList.tsx — タイトルと説明文のリンク一覧 (トップの 4 リンクと、2 つの一覧ページで共用)
  export function DsLinkList(props: { children: ReactNode; emptyMessage?: string }): JSX.Element;
  /** children は TanStack の <Link> (型安全な to / params を保つため、リンクは呼び出し側で書く) */
  export function DsLinkListItem(props: {
    summary?: string | null;
    children: ReactNode;
  }): JSX.Element;

  // common/PageHeading.tsx — ブランドフォントの <h1> と補足文。SitePageView と共用する
  export function PageHeading(props: { title: string; lead?: string | null }): JSX.Element;
  ```

**決めてあること:**

- `DsShell` は `AppShell variant="detail"` + `TreeSidebar` (`treeKind="ds"`、tree は `useLoaderData({ from: "/ds" })`) + `DetailLayout` を合成する。`DetailShell` は変更しない
- パンくずは既存の `Breadcrumb` を使う: `rootLabel="Design System"`、`rootTo="/ds"`、`middle` は一覧ページへのリンク (`middleTo`)。トップページは `current: "Overview"`、一覧ページは `current` に区分名を入れて `middle` なし
- 目次: `hasToc(toc)` のとき `DetailLayout` の `side` に `DetailSideColumn` (toc のみ) を渡し、1024–1279px 用に `TocDisclosure` を本文の前に置く。`DetailShell` の `sideFallback` と同じ出し分けにする
- `PageHeading` は `SitePageView` の `heading` スタイル (ブランドフォント、`fontSize3xl`、`weightMedium`、`lineHeightTight`、`letterSpacing: "-0.01em"`、`marginBottom: space.s6`) を移したもの。`SitePageView` は自前の `<h1>` をやめて `PageHeading` を使う (`/about`・`/now` の見た目は変えない)。補足文は `fontSizeMd`・`textSecondary`・`lineHeightRelaxed` で、補足文があるときは見出しの下余白を `space.s3` にし、補足文の下に `space.s6` を空ける。`/works` の見出し (アイコン付き) は今回は対象外
- `DsProse` は `SitePageView` と同じく `<div data-content-body data-pagefind-body dangerouslySetInnerHTML>` と `FootnoteSection` を描画する。`page` が `null` なら何も描画しない
- `DsLinkList` は `<ul role="list">` (`/works` と同じく、`list-style: none` で失われる list ロールを明示する)。`DsLinkListItem` は `<li>` にリンク (`fontSizeMd`・`weightMedium`・`colors.link`) と、その下の説明文 (`fontSizeSm`・`textSecondary`) を縦に並べる。項目間は `borderSubtle` の区切り線。子が 0 件のときは `emptyMessage` を `textMuted` の段落で表示する
- プリレンダーはこの一覧の `<a href>` をたどって各ページを生成する。リンクを JavaScript 遷移の要素に置き換えないこと
- ルート:
  | ファイル               | path                   | loader                                               | 表示                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
  | ---------------------- | ---------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `route.tsx`            | `/ds`                  | `getDsTreeData()`                                    | `<Outlet />` (`notes/route.tsx` と同じ)                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
  | `index.tsx`            | `/ds/`                 | `getDsStaticPageData({ data: { page: "index" } })`   | `title` は `page?.title ?? "Design System"`、`activeSlug: "overview"`、`toc: []`、`crumb: { current: "Overview" }`。`DsProse` の下に、4 つのリンク (`Principles` → `/ds/principles`、`Guidelines` → `/ds/guidelines`、`Tokens` → `/ds/tokens`、`Components` → `/ds/components`) を `DsLinkList` で並べる。説明文は順に「このデザインシステムを貫く原則。」「個別の UI についての設計ガイドライン。」「色・余白・角丸・文字・影のデザイントークン。」「サイトを構成する UI コンポーネント。」 |
  | `principles.tsx`       | `/ds/principles`       | 同 `page: "principles"`                              | `title` は `page?.title ?? "Principles"`、`crumb: { current: "Principles" }`、目次あり                                                                                                                                                                                                                                                                                                                                                                                                       |
  | `guidelines/index.tsx` | `/ds/guidelines/`      | `getDsGuidelineListData()`                           | `title: "Guidelines"`、`activeSlug: null`、`toc: []`、`crumb: { current: "Guidelines" }`。各ガイドラインへの `<Link to="/ds/guidelines/$slug" params={{ slug }}>` を `DsLinkList` で並べ、`summary` を添える。`emptyMessage: "ガイドラインはまだありません。"`                                                                                                                                                                                                                               |
  | `guidelines/$slug.tsx` | `/ds/guidelines/$slug` | `getDsGuidelineData`。`null` なら `throw notFound()` | `crumb: { middle: { label: "Guidelines", to: "/ds/guidelines" }, current: title }`、目次あり                                                                                                                                                                                                                                                                                                                                                                                                 |
- `head`: `title` は `makeTitle(...)` (トップは `"Design System"`、他は `` `${ページ名} - Design System` `` の形を `makeTitle` に渡す)。`description` は `summary`、なければ `SITE_DESCRIPTION`
- react-perf の lint ルール (`jsx-no-jsx-as-prop` など) を満たすため、JSX・オブジェクトの prop は `useMemo` で安定させる (`DetailShell.tsx` のコメント参照)

- [ ] **Step 1: 失敗するテストを書く**

`DsShell.test.tsx` (既存の `AppShell.test.tsx`・`TreeSidebar.test.tsx` のルーター用ラッパーに合わせる。`/ds` の loader データは Tree 2 件のモックを与える):

```ts
it("パンくず・見出し・補足文・子要素を描画する", () => {
  // crumb: { middle: …, current: "ガイドライン A" }, title: "ガイドライン A", lead: "補足"
  // crumb.middle は { label: "Guidelines", to: "/ds/guidelines" }
  // → "Design System" のリンク (href="/ds")、"Guidelines" のリンク (href="/ds/guidelines")、h1 "ガイドライン A"、"補足"、children
});
it("目次が空なら目次の見出しを描画しない", () => {
  /* toc: [] */
});
it("目次があれば目次を描画する", () => {
  /* toc: [{ depth: 2, text: "節 1", id: "s1" }] → "節 1" へのリンク */
});
```

`Breadcrumb.test.tsx`: `rootTo="/ds"` でリンクの `href` が `/ds` になること。`middleTo="/ds/guidelines"` で中間セグメントがその `href` のリンクになること。

`DsLinkList.test.tsx`: 項目を 2 つ渡すと `list` ロールの中に `listitem` が 2 つあり、それぞれのリンクが `<a href>` として描画され、説明文が表示されること。子が 0 件で `emptyMessage` を渡すと、その文言が表示されること。

- [ ] **Step 2: 失敗を確認 → 実装 → 通ることを確認する**

Run: `npm run typecheck && npm run lint && npm run test`
Expected: すべて PASS (`src/routeTree.gen.ts` は dev / build で再生成される。型エラーが出る場合は `npm run build` ではなく、fixtures を使った `VAULT_ROOT=tests/fixtures/vault npm run dev` を一度起動して生成する。サンドボックス無効化が必要)

- [ ] **Step 3: 表示を確認する**

Run: `VAULT_ROOT=tests/fixtures/vault npm run dev` (サンドボックス無効化が必要)

`/ds`、`/ds/principles`、`/ds/guidelines`、`/ds/guidelines/guideline-a`、`/ds/guidelines/日本語 ガイドライン` を開き、設計書「レイアウト」節のとおりであることを確認する: Tree の並びと選択行・全フォルダの初期展開、パンくず (中間セグメントのリンク)、トップの 4 リンク、一覧ページ、目次、脚注の Marginalia、ダークモード、768px 未満でのツリードロワー。

- [ ] **Step 4: コミットする**

```bash
git add src/components/designSystem src/components/common/Breadcrumb.tsx src/components/common/PageHeading.tsx src/components/site/SitePageView.tsx src/components/layout/DetailSideColumn.tsx src/routes/ds src/routeTree.gen.ts tests/components
git commit -m "feat: Design System のトップ・原則・ガイドラインページを追加"
```

(`src/routeTree.gen.ts` が Git 管理外なら `git add` から外す)

---

### Task 10: トークンページ

**Files:**

- Create: `src/components/designSystem/TokenTables.tsx`、`src/routes/ds/tokens.tsx`
- Test: `tests/components/designSystem/TokenTables.test.tsx`

**Interfaces:**

- Consumes: `DS_*_TOKENS`、`DsShell`、`DS_TREE_SLUG.tokens`
- Produces:
  ```ts
  export const TOKEN_SECTIONS: readonly { id: string; title: string }[];
  // [{ id: "colors", title: "Colors" }, { id: "space", title: "Space" }, { id: "radius", title: "Radius" },
  //  { id: "typography", title: "Typography" }, { id: "shadow", title: "Shadow" }]
  export function TokenTables(): JSX.Element;
  ```

**決めてあること:**

- ルート `/ds/tokens`: `title: "Tokens"`、`lead: "サイト全体で使うデザイントークン。"`、`crumb: { current: "Tokens" }`、`hasMarginalia: false`、`toc` は `TOKEN_SECTIONS` から `depth: 2` で作る
- 各グループは `<section>` + `<h2 id={id}>`。全体を `data-pagefind-body` の要素で包む
- `colors`: `<table>` (列: 見本 / トークン / Light / Dark)。見本は light と dark の 2 つを並べる。列見出しは `<th scope="col">`、トークン名は `<th scope="row">`
- `space`: トークン名・値・値の幅を持つバー。`radius`: 値を角丸に適用した矩形。`typography`: フォント系は見本文 (`あのイーハトーヴォ Aa 123`) にそのフォントを適用、サイズ系はそのサイズ、太さ・行間も同様に適用。`shadow`: 値を影に適用した矩形
- 見本は表示用データの値から描画する。値ごとに変わるスタイルは StyleX の動的スタイル (`(value: string) => ({ backgroundColor: value })` の形) で書く
- 見本は装飾なので `aria-hidden="true"`。値はテキストとしても必ず表示する
- トークン名と値は `typography.fontMono`

- [ ] **Step 1: 失敗するテストを書く**

```ts
it("5 グループを見出し付きで描画する", () => {
  render(<TokenTables />);
  for (const { id, title } of TOKEN_SECTIONS) {
    expect(screen.getByRole("heading", { level: 2, name: title })).toHaveAttribute("id", id);
  }
});
it("色は light と dark の値を併記する", () => {
  const row = screen.getByRole("row", { name: /textPrimary/ });
  expect(within(row).getByText("#1C274C")).toBeInTheDocument();
  expect(within(row).getByText("#E8EAF1")).toBeInTheDocument();
});
it("全トークンの名前を表示する", () => { /* DS_*_TOKENS の全 name が getAllByText で見つかる */ });
```

- [ ] **Step 2: 失敗を確認 → 実装 → 通ることを確認する**

Run: `npm run typecheck && npm run lint && npm run test`
Expected: すべて PASS

- [ ] **Step 3: 表示を確認してコミットする**

dev サーバーで `/ds/tokens` を light / dark の両方で確認する (見本の色が値と合っている、目次から各グループへ移動できる、1023px 以下で表が本文幅からはみ出さない)。

```bash
git add src/components/designSystem/TokenTables.tsx src/routes/ds/tokens.tsx src/routeTree.gen.ts tests/components/designSystem/TokenTables.test.tsx
git commit -m "feat: デザイントークンの一覧ページを追加"
```

---

### Task 11: コンポーネントページ

**Files:**

- Create: `src/components/designSystem/demos.tsx`、`DemoFrame.tsx`、`src/routes/ds/components/index.tsx`、`src/routes/ds/components/$slug.tsx`
- Test: `tests/components/designSystem/demos.test.tsx`

**Interfaces:**

- Consumes: `DS_COMPONENTS`、`getDsComponentDocData`、`DsShell`、`DsProse`、`dsComponentTreeSlug`
- Produces:
  ```ts
  // demos.tsx
  export interface DsDemo { title: string; render: () => ReactNode }
  export const DS_COMPONENT_DEMOS: Readonly<Record<string, readonly DsDemo[]>>; // key は DsComponentMeta.slug
  // DemoFrame.tsx — 見出し付きのデモ枠
  export function DemoFrame(props: { title: string; children: ReactNode }): JSX.Element;
  ```

**決めてあること:**

- デモは実物のコンポーネントを import して描画する。見本専用の複製を作らない
- デモ内のリンクは必ず存在するページだけを指す (プリレンダーのリンク巡回で 404 になるとビルドが失敗する)
- デモの内容:
  | slug          | デモ (見出し: 内容)                                                                                                                                           |
  | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `Icon`        | 「種類」: `home`・`notebook`・`notes`・`book`・`blog`・`works`・`github`・`global` を `label` 付きで並べる / 「サイズ」: `home` を `size` 16・20・28 で並べる |
  | `ThemeToggle` | 「基本」: `<ThemeToggle />`                                                                                                                                   |
  | `Tooltip`     | 「基本」: `Tooltip` の `label` を付けたアイコンボタン 1 つ。ボタンの作りは `Tooltip.stories.tsx` に合わせる                                                   |
- `Icon` の種類名が `IconType` に存在しない場合は、`IconType` に実在する名前へ読み替える
- `DemoFrame`: `<section>` + `<h3>` + 枠 (`borderSubtle` の 1px 枠、`radius.md`、余白 `space.s6` 以上、中身は中央寄せで折り返す)。枠に `data-pagefind-ignore` を付ける
- ルート `/ds/components/` (`components/index.tsx`): loader なし。`title: "Components"`、`activeSlug: null`、`toc: []`、`crumb: { current: "Components" }`。`DS_COMPONENTS` の各項目への `<Link to="/ds/components/$slug" params={{ slug }}>` を `DsLinkList` で並べ、`summary` を添える
- ルート `/ds/components/$slug`:
  - `DS_COMPONENTS` にない slug は `throw notFound()`
  - loader は `getDsComponentDocData` (説明文の Markdown。なければ `null`)
  - `title` はメタの `name`、`lead` は `summary`、`crumb: { middle: { label: "Components", to: "/ds/components" }, current: name }`、`activeSlug: dsComponentTreeSlug(slug)`
  - 構成: デモ群 → 説明文があれば区切り線 (`borderSubtle`) と `DsProse`。`toc`・`hasMarginalia` は説明文のものを使い、なければ空・`false`
  - 見出しとデモ群を `data-pagefind-body` の要素で包む (説明文は `DsProse` 側が持つ)

- [ ] **Step 1: 失敗するテストを書く**

```ts
it("レジストリのデモはメタデータと 1 対 1 に対応する", () => {
  expect(Object.keys(DS_COMPONENT_DEMOS).toSorted()).toEqual(
    DS_COMPONENTS.map((c) => c.slug).toSorted(),
  );
  for (const demos of Object.values(DS_COMPONENT_DEMOS)) expect(demos.length).toBeGreaterThan(0);
});
it.each(DS_COMPONENTS.map((c) => c.slug))("%s のデモが例外なく描画できる", (slug) => {
  // ルーターとテーマのラッパー内で各 demo.render() を <DemoFrame> に入れて render
});
it("デモ内のリンクは固定の既存ページだけを指す", () => {
  // 全デモを描画し、a[href] がすべて ["/notes"] に含まれること
});
it("DemoFrame はデモ領域を検索対象から外す", () => {
  // data-pagefind-ignore 属性を持つ要素の中に children がある
});
```

- [ ] **Step 2: 失敗を確認 → 実装 → 通ることを確認する**

Run: `npm run typecheck && npm run lint && npm run test`
Expected: すべて PASS

- [ ] **Step 3: 表示を確認してコミットする**

dev サーバーで 4 つのコンポーネントページを確認する (`/ds/components/Tooltip` はデモの下に fixtures の説明文と目次が出る。他はデモだけ。キーボードだけでデモを操作できる。ダークモード)。

```bash
git add src/components/designSystem/demos.tsx src/components/designSystem/DemoFrame.tsx src/routes/ds/components src/routeTree.gen.ts tests/components/designSystem/demos.test.tsx
git commit -m "feat: UI コンポーネントのデモページを追加"
```

---

### Task 12: 本番ビルドでの結合検証と記録

**Files:**

- Modify: `docs/implementation-log.md`、`CLAUDE.md` (「現在の実装状況」)
- 検証で不具合が見つかった場合は、担当タスクのファイルを修正し、再発を防ぐテストを足す

- [ ] **Step 1: fixtures で本番ビルドする**

Run: `VAULT_ROOT=tests/fixtures/vault npm run build` (サンドボックス無効化が必要)
Expected: 成功。次がすべて存在する:

```bash
ls dist/client/ds/index.html dist/client/ds/principles/index.html dist/client/ds/tokens/index.html \
   dist/client/ds/guidelines/index.html dist/client/ds/components/index.html \
   dist/client/ds/guidelines/guideline-a/index.html "dist/client/ds/guidelines/日本語 ガイドライン/index.html" \
   dist/client/ds/components/Icon/index.html \
   dist/client/ds/components/ThemeToggle/index.html dist/client/ds/components/Tooltip/index.html
grep -c "/ds" dist/client/sitemap.xml   # 10 以上
```

プリレンダーの出力形 (`<path>/index.html` か `<path>.html` か) は既存の `dist/client/notes/` に合わせて読み替える。

- [ ] **Step 2: `DesignSystem/` のない Vault でビルドできることを確認する**

fixtures の Vault をスクラッチパッドへコピーし、`DesignSystem/` を削除してから `VAULT_ROOT=<コピー先> npm run build` を実行する。
Expected: 成功。`/ds` と `/ds/principles` は見出しだけ、Tree に `Guidelines` がない

- [ ] **Step 3: プレビューで確認する**

Run: `VAULT_ROOT=tests/fixtures/vault npm run preview` (Step 1 のビルド成果物に対して)

- ドットメニューの末尾に「Design System」があり、`/ds` 配下でアクティブ表示になる
- Tree のリンクで全ページを行き来でき、リロードしても表示される (日本語 slug のページを含む)
- サイト内検索でガイドラインの本文がヒットし、デモ内の文言はヒットしない
- 1280px 以上・1024–1279px・768px 未満のそれぞれで、目次とツリーの出方が Notes 詳細と同じ

- [ ] **Step 4: 記録する**

- `docs/implementation-log.md`: Phase 9 の節に「`/ds` (Design System) の追加」を、達成範囲・公開 API・設計判断・次の段階 (設計書「次の段階」と、`TagChips`・`Breadcrumb` の掲載) の構成で追記し、引き継ぎメモの「`/design-system` ページの追加」を完了扱いにする
- `CLAUDE.md`「現在の実装状況」の Phase 9 の記述に 1 句足す

- [ ] **Step 5: 最終確認してコミットする**

Run: `npm run fmt && npm run typecheck && npm run lint && npm run test && git status --short`
Expected: すべて PASS。意図したファイル以外に差分がない

```bash
git add docs/implementation-log.md CLAUDE.md
git commit -m "docs: Design System ページの実装記録を追加"
```
