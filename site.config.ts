import { defineConfig } from "@/lib/config/define.ts";

export default defineConfig({
  site: {
    name: "hiz.blue",
    description: "UI/UX designer, Front-of-the-front-end-ish front-end developer.",
    url: "https://hiz.blue",
    locale: "ja",
    ogImage: "/og-default.png",
  },
  author: {
    name: "hiz",
    bio: "UI/UX designer, Front-of-the-front-end-ish front-end developer.",
    socialLinks: [],
  },
  content: {
    vaultRoot: process.env["VAULT_ROOT"] ?? "",
    notes: {
      path: ".",
      exclude: [
        "Glossary/**",
        "Books/**",
        "Blog/**",
        "Clips/**",
        "Clippings/**",
        "_site/**",
        "DesignSystem/**",
        "TIL/**",
        "Templates/**",
        "tmp/**",
        "CLAUDE.md",
      ],
    },
    glossary: {
      path: "Glossary",
    },
    books: {
      path: "Books",
    },
    blog: {
      path: "Blog",
      // /blog/feed.xml の最大件数
      feedMaxItems: 20,
      // ファイル名日時の解釈タイムゾーン
      timezone: "+09:00",
    },
    designSystem: {
      path: "DesignSystem",
    },
  },
  pages: {
    about: "_site/about.md",
    now: "_site/now.md",
  },
  build: {
    outDir: "dist",
    publicDir: "public",
    strict: true,
  },
  features: {
    rss: true,
    sitemap: true,
    search: true,
  },
});
