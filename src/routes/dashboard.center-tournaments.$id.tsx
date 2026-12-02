import { createFileRoute, Outlet } from "@tanstack/react-router";
import { OrganizerShell } from "@/components/organizer/review/organizer-shell";
import { organizerHead } from "@/lib/organizer-review/data";
export const Route = createFileRoute("/dashboard/center-tournaments/$id")({
  head: () => organizerHead("مدیریت مسابقه"),
  component: OrganizerShell,
});

