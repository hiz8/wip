import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell.tsx";

// 型付きの Link とプリレンダーのリンク巡回がルートを要求するための仮ページ
export const Route = createFileRoute("/ds/tokens")({
  component: TokensPage,
});

function TokensPage() {
  return (
    <AppShell variant="list">
      <h1>Tokens</h1>
    </AppShell>
  );
}
