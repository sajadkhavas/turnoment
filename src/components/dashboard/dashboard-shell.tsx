import { LiveNotifications } from "./live-notifications";
import { organizerRequest } from "@/lib/organizer-api";
import { getDataAdapterMode } from "@/lib/data-adapter";
import { z } from "zod";
import "./dashboard-design.css";
import { MoreHorizontal } from "lucide-react";
import { useEffect, useState, useRef, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { TournamentHeader } from "@/components/tournament/tournament-header";
import { dashboardNav } from "./dashboard-nav";

const itemBase =
  "group relative flex items-center gap-3 rounded-xl text-[13px] font-semibold text-muted-foreground transition-all hover:bg-elevated hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

function SideNav({items}: {items: typeof dashboardNav}) {
  return (
    <nav aria-label="ناوبری داشبورد بازیکن" className="flex flex-col gap-0.5">
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          activeOptions={item.exact ? { exact: true } : undefined}
          className={`${itemBase} h-10 px-3`}
          activeProps={{ className: `${itemBase} h-10 px-3 bg-primary/12 !text-foreground` }}
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-2 start-0 w-0.5 rounded-full bg-gradient-brand"
                />
              )}
              <item.icon
                className={`h-4 w-4 shrink-0 ${isActive ? "text-primary" : ""}`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </>
          )}
        </Link>
      ))}
<button type="button" className="rounded-xl border border-border p-3 text-start text-sm" onClick={logout}>خروج از حساب</button>
    </nav>
  );
}

function ChipNav({items}: {items: typeof dashboardNav}) {
  const more = useRef<HTMLDetailsElement>(null);
  return (
    <nav aria-label="ناوبری داشبورد" className="flex min-w-0 items-center gap-1 py-2">
      {items.slice(0, 4).map((item) => (
        <Link
          key={item.to}
          to={item.to}
          activeOptions={item.exact ? { exact: true } : undefined}
          className="inline-flex h-10 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[10px] font-semibold text-muted-foreground"
          activeProps={{
            className:
              "inline-flex h-10 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-md bg-primary/15 text-[10px] font-bold !text-foreground",
          }}
        >
          <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
          {item.label}
        </Link>
      ))}
      <details ref={more} className="relative shrink-0">
        <summary className="flex h-10 w-10 cursor-pointer list-none flex-col items-center justify-center gap-1 text-[10px]">
          <MoreHorizontal className="size-4" />
          بیشتر
        </summary>
        <div className="absolute end-0 top-12 z-50 w-44 rounded-lg border border-border bg-popover p-2 shadow-lg">
          {items.slice(4).map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => {
                if (more.current) more.current.open = false;
              }}
              className="flex items-center gap-2 rounded-md px-2 py-3 text-xs hover:bg-elevated"
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}
<button type="button" className="rounded-xl border border-border p-3 text-start text-sm" onClick={logout}>خروج از حساب</button>
        </div>
      </details>
    </nav>
  );
}

async function logout() {
  try { await organizerRequest("auth/logout/", "POST", {}); window.location.assign("/login"); }
  catch { window.alert("خروج انجام نشد؛ دوباره تلاش کن."); }
}
export function DashboardShell({ children }: { children: ReactNode }) {
  const [center, setCenter] = useState(false);
  useEffect(() => {
    let active = true;
    if (getDataAdapterMode() === "api") organizerRequest("me/centers/").then((raw) => {
      const data = z.object({items: z.array(z.unknown()), isOperator: z.boolean()}).parse(raw);
      if (active) setCenter(data.items.length > 0);
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  const items = dashboardNav.filter((item) => item.to !== "/dashboard/center" || center);
  return (
    <div className="player-dashboard flex min-h-screen flex-col bg-background">
      <TournamentHeader />
      <LiveNotifications />

      <div className="glass sticky top-16 z-40 border-b border-border lg:hidden">
        <div className="container mx-auto px-4">
          <ChipNav items={items} />
        </div>
      </div>

      <div className="container mx-auto flex-1 px-4 py-5 lg:py-7">
        <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="tile sticky top-24 p-2">
              <p className="px-3 pb-2 pt-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                داشبورد
              </p>
              <SideNav items={items} />
            </div>
          </aside>
          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}

