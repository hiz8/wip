import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell.tsx";

// Vault の本文の wiki-link がたどる先をプリレンダーのために用意する仮ページ
export const Route = createFileRoute("/ds/components/$slug")({
  component: ComponentPage,
});

function ComponentPage() {
  return (
    <AppShell variant="list">
      <h1>{Route.useParams().slug}</h1>
    </AppShell>
  );
}
