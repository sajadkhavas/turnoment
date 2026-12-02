import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  ArrowLeft,
  Users,
  Trophy,
  ArrowUpLeft,
  Clock,
  CalendarDays,
  CheckCircle2,
  Radio,
  Wallet,
  ChevronLeft,
  Gamepad2,
  Ticket,
  ClipboardCheck,
  Flag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReview } from "./review-context";
import { money, faNumber, tehranDate, tehranTime } from "@/lib/organizer-review/rules";
import { statuses } from "@/lib/organizer-review/data";
import { useEffect, useState } from "react";
import { z } from "zod";
import { organizerRequest } from "@/lib/organizer-api";
import { jalaliToISO, isoToJalaliInput } from "@/lib/organizer-review/rules";
const summarySchema = z.object({
  activeEvents: z.number(),
  liveEvents: z.number(),
  monthlyRegistrations: z.number(),
  pendingResults: z.number(),
  missingCheckIns: z.number(),
  pendingReceipts: z.number(),
});
const creditSchema = z.object({
  available: z.number(),
  serverTime: z.string(),
  items: z.array(
    z.object({
      quantity: z.number(),
      remaining: z.number(),
      startsAt: z.string(),
      expiresAt: z.string(),
      revoked: z.boolean(),
    }),
  ),
});
export function Overview() {
  const { center, centerId, events, rawEvents, setCreateOpen, role } = useReview();
  const list = [...events].sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));
  const next = events
    .filter((e) => e.status === "open" && Date.parse(e.startsAt) > Date.now())
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))[0];
  const nextRaw = rawEvents.find((e) => e.id === next?.id);
  const [summary, setSummary] = useState<z.infer<typeof summarySchema>>();
  const [credit, setCredit] = useState<z.infer<typeof creditSchema>>();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setSummary(undefined);
    setCredit(undefined);
    setError("");
    const [y, m] = isoToJalaliInput(new Date().toISOString()).split(" ")[0].split("/");
    const since = jalaliToISO(`${y}/${m}/01 00:00`);
    Promise.all([
      organizerRequest(
        `center-admin/centers/${centerId}/overview/?since=${encodeURIComponent(since)}`,
      ).then(summarySchema.parse),
      organizerRequest(`center-admin/centers/${centerId}/credits/`).then(creditSchema.parse),
    ])
      .then(([stats, credits]) => {
        if (active) {
          setSummary(stats);
          setCredit(credits);
        }
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? organizerErrorMessage(e) : "دریافت آمار انجام نشد.");
      });
    return () => {
      active = false;
    };
  }, [centerId, rawEvents]);
  const grants =
    credit?.items.filter(
      (g) =>
        !g.revoked &&
        Date.parse(g.startsAt) <= Date.parse(credit.serverTime) &&
        Date.parse(g.expiresAt) > Date.parse(credit.serverTime),
    ) || [];
  const allocation = grants.reduce((sum, g) => sum + g.quantity, 0);
  const expiry = grants
    .filter((g) => g.remaining > 0)
    .sort((a, b) => Date.parse(a.expiresAt) - Date.parse(b.expiresAt))[0]?.expiresAt;
  const attention = [
    {
      title: "نتیجه‌ها منتظر ثبت‌اند",
      subtitle: `${faNumber(summary?.pendingResults || 0)} بازی نیاز به ثبت نتیجه دارد`,
      icon: Flag,
      kind: "warning",
      path: "/dashboard/center/operations",
      count: summary?.pendingResults || 0,
    },
    {
      title: "حضور بازیکنان را بررسی کنید",
      subtitle: `${faNumber(summary?.missingCheckIns || 0)} ثبت‌نام هنوز اعلام حضور نکرده است`,
      icon: ClipboardCheck,
      kind: "secondary",
      path: "/dashboard/center/participants",
      count: summary?.missingCheckIns || 0,
    },
    {
      title: "رسیدهای در انتظار بررسی",
      subtitle: `${faNumber(summary?.pendingReceipts || 0)} رسید در انتظار بررسی مدیریت است`,
      icon: Wallet,
      kind: "primary",
      path: "/dashboard/center/finance",
      count: summary?.pendingReceipts || 0,
    },
  ].filter((a) => a.count > 0);
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="review-eyebrow">یک روز خوب برای یک رقابت عالی</p>
          <h1>سلام، به {center} خوش آمدید</h1>
          <p>نبض مسابقه‌ها و کارهای امروز، یک‌جا.</p>
        </div>
        <Button
          size="lg"
          disabled={!["owner", "manager"].includes(role)}
          onClick={() => setCreateOpen(true)}
        >
          <Plus /> مسابقه جدید
        </Button>
      </div>
      {error && (
        <p role="alert" className="mb-4 text-destructive">
          {error}
        </p>
      )}
      <section className="overview-stats" aria-label="آمار مرکز">
        {[
          {
            label: "مسابقه‌های فعال",
            value: summary?.activeEvents,
            meta: summary
              ? `${faNumber(summary.liveEvents)} مسابقه در حال برگزاری`
              : "در حال دریافت آمار",
            icon: Trophy,
            color: "primary",
          },
          {
            label: "ثبت‌نام‌های این ماه",
            value: summary?.monthlyRegistrations,
            meta: next
              ? `${faNumber(next.registered)} ثبت‌نام در مسابقه بعدی`
              : "ثبت‌نام‌های قطعی این ماه شمسی",
            icon: Users,
            color: "secondary",
          },
          {
            label: "تکمیل ظرفیت",
            value: next ? Math.round((next.registered / next.capacity) * 100) : 0,
            suffix: "٪",
            meta: "در مسابقه پیش رو",
            icon: ChartIcon,
            color: "success",
          },
          {
            label: "اعتبار انتشار",
            value: credit?.available,
            meta: credit ? `از ${faNumber(allocation)} اعتبار فعال` : "در حال دریافت اعتبارها",
            icon: Ticket,
            color: "warning",
          },
        ].map((s) => (
          <article key={s.label} className="stat-item">
            <div className="stat-top">
              <span>{s.label}</span>
              <s.icon className={`text-${s.color}`} size={20} />
            </div>
            <strong>
              {s.value === undefined ? "—" : faNumber(s.value)}
              {s.suffix}
            </strong>
            <span className="stat-meta">{s.meta}</span>
          </article>
        ))}
      </section>
      <div className="overview-columns">
        <section className="next-event-section">
          <div className="section-heading">
            <h2>
              <Trophy size={19} /> مسابقه بعدی
            </h2>
            <Link to="/dashboard/center/tournaments">
              همه مسابقه‌ها <ArrowLeft size={15} />
            </Link>
          </div>
          {next ? (
            <article className="next-event">
              <div className="event-cover">
                {nextRaw?.gameImage ? (
                  <img
                    src={nextRaw.gameImage}
                    alt={next.game}
                    onError={(e) => {
                      e.currentTarget.hidden = true;
                    }}
                  />
                ) : (
                  <div className="event-cover-placeholder">
                    <Gamepad2 size={64} aria-hidden="true" />
                    <span>{next.game}</span>
                  </div>
                )}
                <span className="status-pill open">
                  <span /> ثبت‌نام باز
                </span>
                <span className="cover-game">
                  {next.game} <Gamepad2 size={18} />
                </span>
              </div>
              <div className="event-content">
                <div className="event-title-row">
                  <div>
                    <h3>{next.title}</h3>
                    <span>
                      {next.platform} · {nextRaw?.mode === "team" ? "تیمی" : "انفرادی"} ·{" "}
                      {nextRaw?.formatLabel}
                    </span>
                  </div>
                  <span className="game-icon">
                    <Gamepad2 size={23} />
                  </span>
                </div>
                <div className="event-date">
                  <CalendarDays size={16} />
                  {tehranDate(next.startsAt)} <span>•</span>
                  <Clock size={16} />
                  ساعت {tehranTime(next.startsAt)}
                </div>
                <div className="registration-meter">
                  <div>
                    <span>ثبت‌نام بازیکنان</span>
                    <strong>
                      {faNumber(next.registered)}{" "}
                      <small>
                        از {faNumber(next.capacity)} {nextRaw?.mode === "team" ? "تیم" : "نفر"}
                      </small>
                    </strong>
                  </div>
                  <progress value={next.registered} max={next.capacity} />
                  <p>
                    {faNumber(Math.max(0, next.capacity - next.registered))} جای خالی باقی مانده{" "}
                    <span>به وقت تهران</span>
                  </p>
                </div>
                <div className="event-bottom">
                  <span>
                    <Trophy size={17} />{" "}
                    {next.prize ? (
                      <>
                        جایزه <b>{money(next.prize)}</b>
                      </>
                    ) : (
                      "بدون جایزهٔ نقدی"
                    )}
                  </span>
                  <Button asChild>
                    <Link to="/dashboard/center-tournaments/$id" params={{ id: next.id }}>
                      مدیریت مسابقه <ArrowLeft />
                    </Link>
                  </Button>
                </div>
              </div>
            </article>
          ) : (
            <div className="review-empty">
              <Trophy size={38} />
              <h3>مسابقه‌ای در پیش نیست</h3>
              <Button onClick={() => setCreateOpen(true)}>
                <Plus /> مسابقه جدید
              </Button>
            </div>
          )}
        </section>
        <section className="attention-section">
          <div className="section-heading">
            <h2>نیاز به توجه شما</h2>
            <span className="count-label">{faNumber(attention.length)} مورد</span>
          </div>
          {!summary || !attention.length ? (
            <div className="review-empty">
              <CheckCircle2 size={34} />
              <p>
                {summary
                  ? "کاری در انتظار شما نیست."
                  : error
                    ? "آمار کارها دریافت نشد."
                    : "در حال دریافت…"}
              </p>
            </div>
          ) : (
            <div className="attention-list">
              {attention.map((a) => (
                <Link
                  key={a.title}
                  to={a.path as "/dashboard/center/operations"}
                  className="attention-item"
                >
                  <span className={`attention-icon ${a.kind}`}>
                    <a.icon size={20} />
                  </span>
                  <div>
                    <h3>{a.title}</h3>
                    <p>{a.subtitle}</p>
                  </div>
                  <ChevronLeft size={18} />
                </Link>
              ))}
            </div>
          )}
          <div className="credit-preview">
            <div className="credit-heading">
              <span className="credit-icon">
                <Ticket size={21} />
              </span>
              <h3>فرصت رقابت‌های بیشتر</h3>
            </div>
            <p>اعتبارهای انتشار مرکز شما</p>
            <div className="credit-number">
              <strong>{credit ? faNumber(credit.available) : "—"}</strong>
              <span>
                اعتبار باقی‌مانده <small>از {faNumber(allocation)} اعتبار فعال</small>
              </span>
            </div>
            <div className="credit-expiry">
              <Clock size={15} />{" "}
              {expiry
                ? `نزدیک‌ترین انقضا: ${tehranDate(expiry)}`
                : credit
                  ? "اعتبار قابل مصرفی باقی نمانده است"
                  : "در حال دریافت انقضا…"}
            </div>
            <Button variant="outline" asChild>
              <Link to="/dashboard/center/finance">
                جزئیات اعتبارها <ArrowLeft />
              </Link>
            </Button>
          </div>
        </section>
      </div>
      <section className="recent-section">
        <div className="section-heading">
          <h2>مسابقه‌های اخیر</h2>
          <Link to="/dashboard/center/tournaments">
            مشاهده همه <ArrowLeft size={15} />
          </Link>
        </div>
        <div className="event-table-wrap">
          <table className="review-table">
            <thead>
              <tr>
                <th>مسابقه</th>
                <th>وضعیت</th>
                <th>شرکت‌کنندگان</th>
                <th>زمان شروع</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {list.slice(0, 3).map((e) => (
                <tr key={e.id}>
                  <td>
                    <div className="table-event">
                      <span className={`mini-game ${e.game.includes("کانتر") ? "counter" : ""}`}>
                        <Gamepad2 />
                      </span>
                      <div>
                        <strong>{e.title}</strong>
                        <small>
                          {e.game} · {e.platform}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`status-pill ${e.status}`}>
                      <span />
                      {statuses[e.status]}
                    </span>
                  </td>
                  <td>
                    <Users size={15} />
                    {faNumber(e.registered)} / {faNumber(e.capacity)}
                  </td>
                  <td>
                    {tehranDate(e.startsAt)}
                    <small className="table-time">ساعت {tehranTime(e.startsAt)}</small>
                  </td>
                  <td>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to="/dashboard/center-tournaments/$id" params={{ id: e.id }}>
                        مدیریت <ArrowLeft size={14} />
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <p className="review-empty">هنوز مسابقه‌ای ثبت نشده است.</p>}
        </div>
      </section>
      <div className="overview-quicklinks">
        <Link to="/dashboard/center/operations">
          <Radio size={20} />
          <span>
            <strong>همه‌چیز آماده شروع است؟</strong>
            <small>به میز روز مسابقه بروید</small>
          </span>
          <ArrowLeft size={18} />
        </Link>
        <Link to="/dashboard/center/profile">
          <CheckCircle2 size={20} />
          <span>
            <strong>مرکزتان را بهتر معرفی کنید</strong>
            <small>پروفایل و تصاویر مرکز</small>
          </span>
          <ArrowLeft size={18} />
        </Link>
      </div>
    </>
  );
}
function ChartIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 19V5m0 14h16M8 15l4-5 3 2 5-7" />
    </svg>
  );
}
