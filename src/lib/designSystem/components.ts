export interface DsComponentMeta {
  slug: string;
  name: string;
  summary: string;
}

// scripts/post-build.ts は tsx で直接動き StyleX のコンパイルを通らないため、
// このファイルは JSX と StyleX に依存させない。
export const DS_COMPONENTS: readonly DsComponentMeta[] = [
  { slug: "Icon", name: "Icon", summary: "サイト共通のアイコンセット。" },
  {
    slug: "ThemeToggle",
    name: "ThemeToggle",
    summary: "ライト / ダーク / OS 追従を切り替えるボタン。",
  },
  { slug: "Tooltip", name: "Tooltip", summary: "アイコンボタンなどの補足ラベル。" },
];
