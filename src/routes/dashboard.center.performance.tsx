import { createFileRoute } from "@tanstack/react-router";
import { Performance } from "@/components/organizer/review/sections";
import { organizerHead } from "@/lib/organizer-review/data";
export const Route = createFileRoute("/dashboard/center/performance")({
  head: () => organizerHead("عملکرد مرکز"),
  component: Performance,
});

