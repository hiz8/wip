import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell.tsx";

// ナビの型付き Link がルートを要求するための仮ページ
export const Route = createFileRoute("/ds/")({
  component: DesignSystemPage,
});

function DesignSystemPage() {
  return (
    <AppShell variant="list">
      <h1>Design System</h1>
    </AppShell>
  );
}
