import { Outlet, createFileRoute } from "@tanstack/react-router";
import { getDsTreeData } from "@/server/designSystem.ts";

export const Route = createFileRoute("/ds")({
  loader: () => getDsTreeData(),
  component: DesignSystemLayout,
});

function DesignSystemLayout() {
  return <Outlet />;
}
