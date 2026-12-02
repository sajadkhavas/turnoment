import { completePageMeta } from "@/lib/route-metadata";
import { createFileRoute, Outlet, redirect, useRouterState } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardErrorState } from "@/components/dashboard/dashboard-states";
import { organizerRequest } from "@/lib/organizer-api";
import { playerSessionRepository } from "@/lib/player-session";

/**
 * Authenticated player area.
 *
 * The route guard is a UX boundary only. Django must still authorize every
 * private API response independently. During parallel development the mock
 * session adapter keeps the design preview accessible; switching
 * VITE_DATA_ADAPTER=django activates the real P01 session lookup.
 */
export const Route = createFileRoute("/dashboard")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const session = await playerSessionRepository.getSession();
    if (session.state !== "authenticated") {
      throw redirect({ to: "/login" });
    }
    const access = (await organizerRequest("me/centers/")) as { items: { id: string }[] };
    const centerPath = /^\/dashboard\/center(?:[/-]|$)/.test(location.pathname);
    if (
      access.items.length &&
      !centerPath &&
      location.pathname !== "/dashboard/settings" &&
      location.pathname !== "/dashboard/notifications"
    ) {
      throw redirect({ to: "/dashboard/center" });
    }
    if (!access.items.length && centerPath) throw redirect({ to: "/dashboard" });
    if (
      !access.items.length &&
      session.needsProfileSetup &&
      location.pathname.replace(/\/$/, "") !== "/dashboard/profile"
    ) {
      throw redirect({ to: "/dashboard/profile", search: { edit: true } });
    }
    return { session };
  },
  head: () => ({
    meta: completePageMeta(
      [{ title: "داشبورد بازیکن — تورنو مچ" }, { name: "robots", content: "noindex,nofollow" }],
      "حساب بازیکن | تورنو مچ",
      "فضای مسابقه‌ها، پروفایل و تنظیمات بازیکن تورنو مچ.",
    ),
  }),
  errorComponent: () => <DashboardErrorState />,
  component: DashboardLayout,
});
function DashboardLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname.startsWith("/dashboard/center")) return <Outlet />;
  return (
    <DashboardShell>
      <Outlet />
    </DashboardShell>
  );
}
