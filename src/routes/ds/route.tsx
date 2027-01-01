import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/ds")({
  component: DesignSystemLayout,
});

function DesignSystemLayout() {
  return <Outlet />;
}
