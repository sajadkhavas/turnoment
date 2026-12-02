import { createFileRoute } from "@tanstack/react-router";
import { FinancePage } from "@/components/organizer/finance-pages";
export const Route = createFileRoute("/dashboard/prizes")({ component: FinancePage });
