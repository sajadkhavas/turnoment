import { createFileRoute } from "@tanstack/react-router";
import { OrganizerShell } from "@/components/organizer/review/organizer-shell";
import { organizerHead } from "@/lib/organizer-review/data";
export const Route = createFileRoute("/dashboard/center")({
  head: () => organizerHead("فضای مدیریت مرکز"),
  component: OrganizerShell,
});

