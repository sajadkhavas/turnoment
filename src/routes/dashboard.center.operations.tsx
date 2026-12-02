import { createFileRoute } from "@tanstack/react-router";
import { Operations } from "@/components/organizer/review/operations";
import { organizerHead } from "@/lib/organizer-review/data";
export const Route = createFileRoute("/dashboard/center/operations")({
  head: () => organizerHead("میز روز مسابقه"),
  component: Operations,
});

