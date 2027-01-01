import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell.tsx";

// 型付きの Link とプリレンダーのリンク巡回がルートを要求するための仮ページ
export const Route = createFileRoute("/ds/components/")({
  component: ComponentsPage,
});

function ComponentsPage() {
  return (
    <AppShell variant="list">
      <h1>Components</h1>
    </AppShell>
  );
}
