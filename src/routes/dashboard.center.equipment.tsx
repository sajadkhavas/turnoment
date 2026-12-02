import { createFileRoute } from "@tanstack/react-router";
import { Equipment } from "@/components/organizer/review/sections";
import { organizerHead } from "@/lib/organizer-review/data";
export const Route = createFileRoute("/dashboard/center/equipment")({
  head: () => organizerHead("تجهیزات و ساعت کاری"),
  component: Equipment,
});

