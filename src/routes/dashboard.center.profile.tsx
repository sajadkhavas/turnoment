import { createFileRoute } from "@tanstack/react-router";
import { CenterProfile } from "@/components/organizer/review/sections";
import { organizerHead } from "@/lib/organizer-review/data";
export const Route = createFileRoute("/dashboard/center/profile")({
  head: () => organizerHead("پروفایل مرکز"),
  component: CenterProfile,
});

