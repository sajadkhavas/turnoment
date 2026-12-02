import { createFileRoute } from "@tanstack/react-router";
import { Participants } from "@/components/organizer/review/operations";
import { organizerHead } from "@/lib/organizer-review/data";
export const Route = createFileRoute("/dashboard/center/participants")({
  head: () => organizerHead("بازیکنان و دعوت‌ها"),
  component: Participants,
});

