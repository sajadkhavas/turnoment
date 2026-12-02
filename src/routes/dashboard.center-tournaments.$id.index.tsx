import { createFileRoute } from "@tanstack/react-router";
import { EventDetail } from "@/components/organizer/review/event-detail";
import { organizerHead } from "@/lib/organizer-review/data";
export const Route = createFileRoute("/dashboard/center-tournaments/$id/")({
  head: () => organizerHead("جزئیات مسابقه مرکز"),
  component: Page,
});
function Page() {
  const { id } = Route.useParams();
  return <EventDetail id={id} />;
}

