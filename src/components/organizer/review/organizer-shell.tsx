import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { useState } from "react";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Trophy,
  Radio,
  Users,
  Wallet,
  ChartNoAxesCombined,
  Building2,
  Monitor,
  ShieldCheck,
  Settings,
  ChevronDown,
  ArrowUpLeft,
  Plus,
  Bell,
  Menu,
  X,
  LogOut,
  Headphones,
  FlaskConical,
  Search,
  CheckCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { navItems } from "@/lib/organizer-review/data";
import { ReviewProvider, useReview } from "./review-context";
import { QuickCreate } from "./quick-create";
const emblem = { url: "/brand/tournomatch-icon.png" };
const wordmark = { url: "/brand/tournomatch-wordmark.webp" };
const icons = [
  LayoutDashboard,
  Trophy,
  Radio,
  Users,
  Wallet,
  ChartNoAxesCombined,
  Building2,
  Monitor,
  ShieldCheck,
  Settings,
];
function Shell() {
  const {
    center,
    setCenter,
    setCreateOpen,
    notice,
    notify,
    scenario,
    refresh,
    centers,
    centerId,
    role,
  } = useReview();
  const [mobile, setMobile] = useState(false),
    [notifications, setNotifications] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current = navItems.find((n) => n.path === pathname);
  return (
    <div className="organizer-app" dir="rtl">
      <aside className={`organizer-sidebar ${mobile ? "mobile-open" : ""}`}>
        <div className="organizer-brand">
          <img src={emblem.url} alt="" />
          <img src={wordmark.url} alt="تورنو مچ" />
          <Button
            variant="ghost"
            size="icon"
            className="sidebar-close"
            aria-label="بستن منو"
            onClick={() => setMobile(false)}
          >
            <X />
          </Button>
        </div>
        <div className="workspace-label">
          فضای برگزارکننده <span>مرکز بازی</span>
        </div>
        <label className="center-select">
          <span className="center-avatar">
            <Building2 size={21} />
          </span>
          <span>
            <strong>{center}</strong>
            <small>
              {role === "owner" ? "مالک مرکز" : role === "manager" ? "مدیر مرکز" : "همکار مرکز"}
            </small>
          </span>
          <ChevronDown size={15} />
          <select
            aria-label="انتخاب مرکز"
            value={centerId}
            onChange={(e) => setCenter(e.target.value)}
          >
            {centers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <nav aria-label="بخش‌های مدیریت مرکز">
          {navItems.map((n, i) => {
            const Icon = icons[i] ?? LayoutDashboard;
            return (
              <Link
                key={n.key}
                to={n.path}
                activeOptions={{ exact: true }}
                className={`organizer-nav ${pathname === n.path ? "active" : ""}`}
                onClick={() => setMobile(false)}
              >
                <Icon size={19} />
                <span>{n.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <a href="/tournaments" className="public-link">
            <ArrowUpLeft size={17} /> مشاهده تورنو مچ
          </a>
          <Link to="/dashboard/center/settings" className="support-link">
            <Headphones size={19} />
            <div>
              <strong>کنارتان هستیم</strong>
              <span>راهنما و پشتیبانی</span>
            </div>
            <ChevronDown size={15} />
          </Link>
          <div className="organizer-user">
            <span className="user-avatar">م</span>
            <div>
              <strong>مدیر مرکز</strong>
              <span>حساب مرکز</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="خروج از حساب"
              title="خروج"
              onClick={() =>
                void import("@/lib/organizer-api")
                  .then(({ organizerRequest }) => organizerRequest("auth/logout/", "POST"))
                  .then(() => window.location.assign("/login"))
                  .catch((e) => notify(organizerErrorMessage(e)))
              }
            >
              <LogOut size={17} />
            </Button>
          </div>
        </div>
      </aside>
      {mobile && <div className="sidebar-scrim" onClick={() => setMobile(false)} />}
      <div className="organizer-body">
        <header className="organizer-topbar">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label="باز کردن منو"
              onClick={() => setMobile(true)}
            >
              <Menu />
            </Button>
            <img className="mobile-brand" src={wordmark.url} alt="تورنو مچ" />
            <span className="topbar-breadcrumb">
              فضای برگزارکننده <span>/</span> <b>{current?.label ?? "مدیریت مسابقه"}</b>
            </span>
          </div>
          <div className="topbar-actions">
            <span className="tehran-label">به وقت تهران</span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="اعلان‌ها"
              title="اعلان‌ها"
              onClick={() => setNotifications(!notifications)}
            >
              <Bell />
            </Button>
            <span className="user-avatar small">م</span>
          </div>
          {notifications && (
            <div className="notification-popover">
              <strong>اعلان‌ها</strong>
              <p>اعلان‌های حساب را از بخش پیام‌ها دنبال کنید.</p>
              <a href="/dashboard/notifications">مشاهده اعلان‌ها</a>
            </div>
          )}
        </header>
        {notice && (
          <div className="review-notice" role="status">
            <CheckCheck size={18} />
            {notice}
            <Button variant="ghost" size="icon" aria-label="بستن پیام" onClick={() => notify("")}>
              <X />
            </Button>
          </div>
        )}
        <main className="organizer-main">
          {scenario === "loading" ? (
            <div className="review-loading" role="status">
              <div className="review-spinner" /> در حال دریافت اطلاعات مرکز…
            </div>
          ) : scenario === "error" ? (
            <div className="review-empty">
              <Radio size={38} />
              <h1>اطلاعات مرکز دریافت نشد</h1>
              <p>اتصال را بررسی کنید؛ اطلاعات قبلی شما تغییر نکرده است.</p>
              <Button onClick={() => window.location.reload()}>تلاش دوباره</Button>
            </div>
          ) : scenario === "revoked" || scenario === "pending" ? (
            <div className="review-empty">
              <ShieldCheck size={42} />
              <h1>
                {scenario === "pending"
                  ? "درخواست میزبانی در انتظار بررسی است"
                  : "دسترسی مدیریت این مرکز فعال نیست"}
              </h1>
              <p>تا تأیید عضویت فعال، اطلاعات و عملیات مرکز در دسترس نیست.</p>
              <Button asChild variant="outline">
                <a href="/dashboard">حساب بازیکن</a>
              </Button>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
        <footer className="organizer-footer">
          <span>تورنو مچ؛ از اولین ثبت‌نام تا آخرین بازی</span>
          <span>مدیریت مسابقات مرکز</span>
        </footer>
      </div>
      <QuickCreate />
    </div>
  );
}
export function OrganizerShell() {
  return (
    <ReviewProvider>
      <Shell />
    </ReviewProvider>
  );
}
