import { createFileRoute } from "@tanstack/react-router";
import { Overview } from "@/components/organizer/review/overview";
import { organizerHead } from "@/lib/organizer-review/data";
export const Route = createFileRoute("/dashboard/center/")({
  head: () => organizerHead("نمای کلی مرکز"),
  component: Overview,
});

