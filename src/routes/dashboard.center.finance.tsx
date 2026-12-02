import { createFileRoute } from "@tanstack/react-router";
import { Finance } from "@/components/organizer/review/sections";
import { organizerHead } from "@/lib/organizer-review/data";
export const Route = createFileRoute("/dashboard/center/finance")({
  head: () => organizerHead("مالی و اعتبارها"),
  component: Finance,
});

