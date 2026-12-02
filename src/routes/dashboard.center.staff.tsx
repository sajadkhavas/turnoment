import { createFileRoute } from "@tanstack/react-router";
import { Staff } from "@/components/organizer/review/sections";
import { organizerHead } from "@/lib/organizer-review/data";
export const Route = createFileRoute("/dashboard/center/staff")({
  head: () => organizerHead("همکاران و دسترسی‌ها"),
  component: Staff,
});

