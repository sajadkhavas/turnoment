import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export function LiveNotifications() {
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    const configured = import.meta.env.VITE_API_BASE_URL?.trim();
    if (!configured) return;
    const base = configured.endsWith("/") ? configured : configured + "/";
    let active = true;
    let controller: AbortController | undefined;
    let timer: number | undefined;
    let failures = 0;

    function schedule() {
      if (!active || document.visibilityState !== "visible" || controller || timer !== undefined) return;
      const delay = Math.min(100_000, 15_000 * 2 ** failures);
      timer = window.setTimeout(() => {
        timer = undefined;
        void refresh();
      }, delay * (1 + Math.random() * 0.2));
    }

    async function refresh() {
      if (!active || controller || document.visibilityState !== "visible") return;
      const request = new AbortController();
      controller = request;
      const timeout = window.setTimeout(() => request.abort(), 8_000);
      try {
        const response = await fetch(new URL("api/v1/me/notifications/", base), {
          credentials: "include",
          signal: request.signal,
        });
        if (!response.ok) throw new Error("Notification refresh failed");
        const data = await response.json();
        if (!Number.isInteger(data.summary?.unread) || data.summary.unread < 0) {
          throw new Error("Invalid unread count");
        }
        failures = 0;
        if (active) setUnread(data.summary.unread);
      } catch {
        failures = Math.min(failures + 1, 3);
      } finally {
        window.clearTimeout(timeout);
        controller = undefined;
        schedule();
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === "visible") {
        schedule();
      } else {
        window.clearTimeout(timer);
        timer = undefined;
      }
    }

    if (document.visibilityState === "visible") {
      timer = window.setTimeout(() => {
        timer = undefined;
        void refresh();
      }, Math.random() * 3_000);
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      active = false;
      controller?.abort();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);
  return <Link to="/dashboard/notifications" className="mx-4 my-2 rounded-xl border border-border p-3 text-sm"
    aria-label={`اعلان‌ها؛ ${unread} خوانده‌نشده`}>
    اعلان‌ها <span aria-live="polite">{unread > 0 ? `(${unread})` : ""}</span>
  </Link>;
}

