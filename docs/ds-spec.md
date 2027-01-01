# Design System 仕様

このサイト自身のデザインシステムを公開ページとして載せる **Design System** (`/ds`) の仕様を定義する。文章中心の内容は Obsidian Vault の `DesignSystem/` フォルダ、トークンと UI コンポーネントはリポジトリ内のコードをソースとする。

本ドキュメントは Design System 固有の仕様に限定する。公開状態の指定は `docs/content-spec.md`、レイアウトの基本は `docs/ui-spec.md`、ビルドパイプラインとリンク解決は `docs/build-spec.md` を参照。

## コンセプト

- 読者は 2 者。デザイン・実装の判断に迷ったときに立ち返る自分と、UI/UX デザイナー兼フロントエンド開発者としての設計の考え方と実物を確かめる、ポートフォリオとして見る人
- 文章による根拠 (原則・ガイドライン) と実物 (トークン・コンポーネント) を 1 か所で読める場所にする。Storybook は開発時の確認用であり、公開する参照先は `/ds` とする
- 文章中心の内容は、コードを変えずに Obsidian でのファイル追加だけで増やせるようにする
- ページ名・ナビのラベルは「Design System」とする

## ソースとデータモデル

### 配置

| 内容                             | ソース                                                        |
| -------------------------------- | ------------------------------------------------------------- |
| トップの本文・原則・ガイドライン | Vault の `DesignSystem/` (`content.designSystem.path` で指定) |
| コンポーネントの説明文           | Vault の `DesignSystem/components/`                           |
| コンポーネントのデモ・メタデータ | リポジトリ内のレジストリ                                      |
| デザイントークンの表示用データ   | リポジトリ内 (`src/lib/designSystem/`)                        |

Notes 収集の `exclude` には `DesignSystem/**` を含める。

### Vault のフォルダ構成

```
DesignSystem/
  index.md            トップページの本文。デザインシステムの簡単な紹介 (任意)
  principles.md       デザイン原則 (任意)
  guidelines/*.md     ガイドライン。1 ファイル = 1 ページ
  components/*.md     コンポーネントの説明文。ファイル名 = コンポーネントの slug (任意)
```

- slug は他のコンテンツタイプと同じくファイル名 (拡張子なし)。日本語・空白を含むファイル名はそのまま URL になる
- フォルダがない、または空のときはエラーにせず、Vault 由来の内容がない状態として扱う

### frontmatter スキーマ

全項目が任意。未知のキー (`tags`・`featured` など) は無視する。

| キー               | 用途                                                                        |
| ------------------ | --------------------------------------------------------------------------- |
| `draft` / `status` | 公開状態。他のコンテンツタイプと同じ規則 (併記はビルドエラー、なければ公開) |
| `title`            | ページ見出し。省略時の値は下記                                              |
| `summary`          | 一覧ページでの説明と `<meta name="description">`                            |
| `order`            | サイドバーでの並び順 (数値の昇順)。省略したものは後ろに、タイトル順で並ぶ   |
| `updated`          | sitemap の `lastmod`                                                        |

`title` を省略した場合の見出しは、`index.md` が「Design System」、`principles.md` が「Principles」、ガイドラインはファイル名とする。コンポーネントページの見出しはレジストリの表示名で、Markdown の `title` は使わない。

### バリデーション

以下は `build.strict` の値によらずビルドエラーとする。

- `DesignSystem/` 内のファイル名の重複 (フォルダ全体で一意。Obsidian のリンク解決と揃える)。検査するのは公開されているファイルだけで、非公開のファイルは対象外
- 上記のフォルダ構成以外の場所にある Markdown (例: `DesignSystem/memo.md`、孫フォルダ内のファイル)。エラーメッセージには置ける場所を示す
- レジストリにない slug の Markdown が `components/` にある (ファイル名の打ち間違いの検出)。検査するのは公開されているファイルだけで、非公開のファイルは対象外。エラーメッセージには登録済みの slug を示す
- `draft` と `status` の併記、不正な値

## URL 構造

トレイリングスラッシュなし。

| URL                     | 内容                                  | ソース                            |
| ----------------------- | ------------------------------------- | --------------------------------- |
| `/ds`                   | トップ。簡単な紹介 + 4 区分へのリンク | Vault (`index.md`)                |
| `/ds/principles`        | デザイン原則                          | Vault (`principles.md`)           |
| `/ds/guidelines`        | ガイドラインの一覧                    | Vault                             |
| `/ds/guidelines/[slug]` | ガイドライン各ページ                  | Vault (`guidelines/*.md`)         |
| `/ds/tokens`            | デザイントークン一覧                  | リポジトリ                        |
| `/ds/components`        | コンポーネントの一覧                  | リポジトリ                        |
| `/ds/components/[slug]` | コンポーネント各ページ                | リポジトリのデモ + Vault の説明文 |

4 区分は Principles / Guidelines / Tokens / Components。

静的ページの生成はページ内の通常のリンク (`<a href>`) の巡回で行う。Tree の行は JavaScript で遷移するため巡回の対象にならない。そのため、トップページの 4 区分へのリンクと 2 つの一覧ページで、全ページへ通常のリンクを通す。

## 左サイドメニュー

全ページ共通で、Notes / Glossary / Books と同じ Tree (`TreeSidebar` = 検索欄 + `ContentTree`) を使う。

```
[ Filter…      ]
  Overview
  Principles
▾ Guidelines
    (各ガイドライン)
  Tokens
▾ Components
    Icon
    ThemeToggle
    Tooltip
```

- 最上位は `Overview` (葉、`/ds`)、`Principles` (葉、`/ds/principles`)、`Guidelines` (フォルダ)、`Tokens` (葉、`/ds/tokens`)、`Components` (フォルダ) の順
- フォルダの中身はガイドライン・コンポーネントの各ページ
- 現在地のページを選択表示し、初期表示では全フォルダを展開する (ページ数が少ないため)
- 行の見た目と挙動 (1 行での省略、選択行の表現、開閉、検索での絞り込み) は他のコンテンツタイプの Tree と同じ
- モバイルでは既存のツリードロワー (パンくず先頭のトリガー) で開く
- `Overview`・`Principles` は原稿がなくても常に表示する。ガイドラインが 0 件のときは `Guidelines` フォルダを表示しない

## ページ仕様

### 共通

- パンくず: `Design System / 区分 / ページ名`。根の `Design System` は `/ds` へのリンク、区分の `Guidelines`・`Components` は一覧ページへのリンク
- `index.md`・`principles.md` がなければ、それぞれのページは `/about` と同じく本文を表示せず見出しを表示する。トップページの 4 区分へのリンクは、`index.md` の有無にかかわらず常に表示する

### トップページ (`/ds`)

- 見出し「Design System」、`index.md` の本文 (このサイト hiz.blue のデザインシステムであることの簡単な紹介)、4 区分へのリンク (区分名と 1 行の説明) を表示する
- 本文は他のページと同じ本文幅とし、目次は出さない

### 一覧ページ (`/ds/guidelines`・`/ds/components`)

- 見出しと、各ページへのリンク (タイトルと `summary`) の一覧
- コンポーネント一覧の表示名と説明は、レジストリの表示名と一行の説明 (`summary`) を使う。説明文の Markdown の `title`・`summary` は使わない
- Tree に対応する行はないため、選択行なしで表示する
- ガイドラインが 0 件のときは、その旨の一文を表示する

### 本文ページ (`/ds/principles`・`/ds/guidelines/[slug]`)

- Notes 詳細と同じ本文レイアウト
- 目次 (H2・H3)、Marginalia、脚注、Callout を Notes 詳細と同じ挙動で表示する
- バックリンクとメタ情報 (タグ等) は表示しない

### トークンページ (`/ds/tokens`)

`src/styles/tokens.stylex.ts` の 5 グループを一覧する。目次は 5 グループへのリンクとする。

| グループ     | 見せ方                                                          |
| ------------ | --------------------------------------------------------------- |
| `colors`     | light と dark の色見本を並べ、トークン名、light の値、dark の値 |
| `space`      | 長さを示すバー、トークン名、値                                  |
| `radius`     | 角丸を適用した見本、トークン名、値                              |
| `typography` | フォント・サイズ・太さ・行間を適用した見本文、トークン名、値    |
| `shadow`     | 影を適用した見本、トークン名、値                                |

- StyleX の `defineVars` はコンパイル時に CSS 変数参照へ置き換わり、実行時に値の文字列を取り出せない。そのため、名前と値 (light / dark) は表示用データとして `src/lib/designSystem/` に持ち、見本は表示用データの値から描画する
- `codeBg` や `calloutNoteBg` のように `*-vars.css` の CSS 変数を指すトークンは、その CSS 変数の light / dark の値を載せる
- 表示用データと実際のトークン定義の一致はテストで保証する。少なくともトークン名の集合の一致を検証する
- `brand-vars.css` などのブランド・バナー用 CSS 変数は載せない

### コンポーネントページ (`/ds/components/[slug]`)

構成は、見出しと説明 → デモ (枠で囲み、見出しを付ける) → Vault の説明文 (あれば)。`DesignSystem/components/<slug>.md` がなければデモだけを表示する。

#### レジストリ

- デモの登録簿をリポジトリ内に持つ。1 エントリ = 1 コンポーネントで、slug、表示名、一行の説明、デモの並び (各デモは見出しと、描画する関数) を持つ
- デモは見本専用の複製ではなく、サイトで使っている実物のコンポーネントを import して描画する
- メタデータ部 (slug・表示名・説明。JSX と StyleX を含まない) とデモ部 (描画関数) に分ける。sitemap を作る `scripts/post-build.ts` は `tsx` で直接動き、StyleX のコンパイルを通らないため、デモ部を import できない
- ページの一覧 (ルートの生成、サイドバー、sitemap) はレジストリから作る

#### 掲載コンポーネント

`Icon`、`ThemeToggle`、`Tooltip`。

- デモ内のリンクは、必ず存在するページ (`/notes` など) だけを指す。デモ内のリンクもプリレンダーのリンク巡回 (`crawlLinks` + `failOnError`) の対象となるため
- デモとして置くコンポーネントは、ページの別の機能 (ツリードロワーなど) を操作するトリガーや、ページ内で重複する同名のランドマークを内包しないものに限る。`ThemeToggle` のデモはナビのものと同じ状態を共有するため掲載する

## レイアウトと Marginalia

デスクトップ幅の構成。モバイル幅は既存ページの挙動に従う。

```
┌────┬──────────────────┬──────────────────────────────┬──────────┐
│Icon│ [ Filter…      ] │ Design System / Guidelines / …│          │
│Nav │   Overview       │ # ページ見出し                │ 目次     │
│    │   Principles     │                              │  1. …    │
│    │ ▾ Guidelines     │ 本文 (左右に Marginalia)      │  2. …    │
│    │     …            │                              │          │
│    │   Tokens         │                              │          │
│    │ ▾ Components     │                              │          │
│    │     Icon …       │                              │          │
└────┴──────────────────┴──────────────────────────────┴──────────┘
```

- 本文ページ・コンポーネントページ・トークンページは、詳細ページと同じレイアウト (本文幅 44rem) を使い、右に目次を置く
- デモ枠とトークンの一覧は本文幅に収める
- コンポーネントの Vault の説明文に H2・H3、脚注、Callout があれば、目次と Marginalia を本文ページと同じ挙動で表示する

## Markdown 拡張記法とリンク解決

Vault の本文は Notes と同じ拡張記法をサポートする。

リンクグラフの「受け手」には加えない。ただし Design System 内の相互リンクは解決する。

- `DesignSystem/` の Markdown からの `[[wiki-link]]` は、Notes / Glossary / Books と、Design System 内の他ページへ解決する (コンポーネントの説明文からガイドラインへ `[[ガイドライン名]]` でリンクできる)
- リンク先になるのは Markdown ファイルがあるページだけ

| ファイル          | URL                |
| ----------------- | ------------------ |
| `index.md`        | `/ds`              |
| `principles.md`   | `/ds/principles`   |
| `guidelines/X.md` | `/ds/guidelines/X` |
| `components/X.md` | `/ds/components/X` |

- 説明文の Markdown がないコンポーネントページ (レジストリにだけあるもの) は `[[…]]` では指せない (Obsidian 上でもリンク先が存在しないため)。必要なら通常の Markdown リンクで書く
- Embed (`![[…]]`) の本文展開は Design System 内のページ同士に限る。種別をまたぐ Embed は本文を展開せずテキスト化する
- Design System 内のページと他のコンテンツタイプで名前が衝突する場合、Design System の本文からその名前へ接頭辞なしでリンクすると、曖昧リンクのビルドエラーとする。型接頭辞 `[[DesignSystem/名前]]` のように種別を指定して回避できる
- Notes / Glossary / Books / Blog の本文から Design System のページへの `[[wiki-link]]` は解決しない (未解決リンクと同じ扱い)。バックリンクも持たない
- そのため、ノートを `DesignSystem/` に移すと、他のノートからそのノートへのリンクはリンクではなくなる

## グローバル統合

| 箇所            | 対応                                                                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ナビ            | ドットメニュー (`MENU_NAV_SECTIONS`) の末尾に `{ to: "/ds", label: "Design System" }` を追加 (アイコンなし)。`/ds/…` 配下でもアクティブ表示にする            |
| sitemap         | `/ds`・原則・トークン・2 つの一覧ページ・各ガイドライン・各コンポーネントを含める                                                                            |
| 検索 (Pagefind) | Vault 由来の本文は他のコンテンツタイプと同じく検索対象。コンポーネントページは見出し・説明・Vault の本文を対象とし、デモ領域は `data-pagefind-ignore` で外す |

Design System は、タグ、Atom フィード、トップページ (`/`) への掲載の対象外とする。

## アクセシビリティ

サイト全体と同じく WCAG 2.2 AA 準拠とし、すべての機能をキーボードで操作できるようにする。ダークモードにも対応する。

## 設定ファイル追記 (`site.config.ts`)

```ts
content: {
  notes: {
    path: ".",
    exclude: [
      // 既存の除外パターンに追加
      "DesignSystem/**",
    ],
  },
  // ...
  designSystem: {
    path: "DesignSystem", // 既定値
  },
},
```
