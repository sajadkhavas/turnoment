import { createFileRoute } from "@tanstack/react-router";
import { OrganizerSettings } from "@/components/organizer/review/sections";
import { organizerHead } from "@/lib/organizer-review/data";
export const Route = createFileRoute("/dashboard/center/settings")({
  head: () => organizerHead("تنظیمات و راهنما"),
  component: OrganizerSettings,
});

