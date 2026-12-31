import { useMemo } from "react";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute, notFound, useLoaderData } from "@tanstack/react-router";
import { DetailShell } from "@/components/layout/DetailShell.tsx";
import type { DetailCrumb } from "@/components/layout/DetailShell.tsx";
import { getNoteDetailData } from "@/server/loaders.ts";
import { makeTitle } from "@/lib/seo/title.ts";
import { SITE_DESCRIPTION } from "@/lib/config/static.ts";
import { colors, space, typography } from "@/styles/tokens.stylex.ts";

const styles = stylex.create({
  title: {
    marginBottom: space.s5,
    fontSize: typography.fontSize3xl,
    fontWeight: typography.weightBold,
    lineHeight: typography.lineHeightTight,
    color: colors.textPrimary,
  },
});

export const Route = createFileRoute("/notes/$slug")({
  loader: async ({ params }) => {
    const note = await getNoteDetailData({ data: { slug: params.slug } });
    if (!note) {
      throw notFound();
    }
    return note;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: makeTitle(loaderData?.title ?? null) },
      {
        name: "description",
        content: loaderData?.summary ?? SITE_DESCRIPTION,
      },
    ],
  }),
  component: NoteDetail,
});

function NoteDetail() {
  const note = Route.useLoaderData();
  const tree = useLoaderData({ from: "/notes" });
  const header = useMemo(
    () => (
      <header>
        <h1 {...stylex.props(styles.title)}>{note.title}</h1>
      </header>
    ),
    [note.title],
  );
  const crumb = useMemo<DetailCrumb>(
    () => ({ to: "/notes", label: "Notes", middle: note.folder, current: note.title }),
    [note.folder, note.title],
  );
  const meta = useMemo(
    () => ({ created: note.created, updated: note.updated, tags: note.tags }),
    [note.created, note.updated, note.tags],
  );

  return (
    <DetailShell
      tree={tree}
      treeKind="notes"
      activeSlug={note.slug}
      toc={note.toc}
      backlinks={note.incomingLinks}
      crumb={crumb}
      meta={meta}
      html={note.html}
      header={header}
      footnotes={note.footnotes}
      callouts={note.callouts}
    />
  );
}
