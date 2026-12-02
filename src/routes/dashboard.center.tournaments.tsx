import { createFileRoute } from "@tanstack/react-router";
import { Tournaments } from "@/components/organizer/review/tournaments";
import { organizerHead } from "@/lib/organizer-review/data";
export const Route = createFileRoute("/dashboard/center/tournaments")({
  head: () => organizerHead("مسابقه‌های مرکز"),
  component: Tournaments,
});

