import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/media")({
  beforeLoad: () => {
    throw redirect({ href: "/admin/gaming_resources/photosubmission/" });
  },
});
