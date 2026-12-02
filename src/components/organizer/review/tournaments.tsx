import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { useMemo, useState, useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  Search,
  SlidersHorizontal,
  List,
  LayoutGrid,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Copy,
  Archive,
  ArrowLeft,
  Gamepad2,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReview } from "./review-context";
import { statuses, type ReviewEvent } from "@/lib/organizer-review/data";
import { faNumber, tehranDate, tehranTime } from "@/lib/organizer-review/rules";
import { organizerRequest } from "@/lib/organizer-api";
import { isoToJalaliInput } from "@/lib/organizer-review/rules";
import { jalaaliMonthLength } from "jalaali-js";
export function Tournaments() {
  const { events, setCreateOpen, notify, refresh, role, centerId } = useReview();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [month, setMonth] = useState(() =>
    isoToJalaliInput(new Date().toISOString()).split(" ")[0].slice(0, 7),
  );
  const [year, monthNumber] = month.split("/").map(Number);
  function shiftMonth(offset: number) {
    const d = new Date(Date.UTC(year, monthNumber - 1 + offset, 1));
    setMonth(`${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`);
  }
  function monthOf(date: string) {
    return isoToJalaliInput(date).split(" ")[0].slice(0, 7);
  }
  async function act(id: string, command: string) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await organizerRequest(`center-admin/tournaments/${id}/actions/`, "POST", { command });
      await refresh();
      notify(
        command === "duplicate"
          ? "کپی پیش‌نویس ذخیره شد؛ زمان و شرایط را پیش از انتشار بررسی کنید."
          : "وضعیت بایگانی ذخیره شد.",
      );
    } catch (e) {
      notify(e instanceof Error ? organizerErrorMessage(e) : "عملیات انجام نشد.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const [q, setQ] = useState(""),
    [status, setStatus] = useState("all"),
    [game, setGame] = useState("all"),
    [platform, setPlatform] = useState("all"),
    [organizer, setOrganizer] = useState("all"),
    [date, setDate] = useState("all"),
    [sort, setSort] = useState("soon"),
    [view, setView] = useState("list"),
    [filters, setFilters] = useState(false),
    [page, setPage] = useState(0),
    [saved, setSaved] = useState("");
  const filtered = useMemo(
    () =>
      events
        .filter((e) =>
          `${e.title} ${e.game}`.toLocaleLowerCase().includes(q.trim().toLocaleLowerCase()),
        )
        .filter(
          (e) =>
            (status === "all" ? e.status !== "archived" : e.status === status) &&
            (game === "all" || e.game === game) &&
            (platform === "all" || e.platform === platform) &&
            (date === "all" || monthOf(e.startsAt) === month) &&
            (organizer !== "registered" || e.registered > 0),
        )
        .sort((a, b) =>
          sort === "title"
            ? a.title.localeCompare(b.title, "fa")
            : sort === "soon"
              ? Date.parse(a.startsAt) - Date.parse(b.startsAt)
              : Date.parse(b.startsAt) - Date.parse(a.startsAt),
        ),
    [events, q, status, game, platform, date, sort, month, organizer],
  );
  const rows = filtered.slice(page * 10, (page + 1) * 10);
  useEffect(() => {
    setPage(0);
  }, [centerId, platform, date, organizer, month]);
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="review-eyebrow">از ایده تا سوت پایان</p>
          <h1>مسابقه‌ها</h1>
          <p>همه رقابت‌های مرکز، با وضعیت و اقدام بعدی.</p>
        </div>
        <Button disabled={!["owner", "manager"].includes(role)} onClick={() => setCreateOpen(true)}>
          <Plus /> مسابقه جدید
        </Button>
      </div>
      <div className="tournament-toolbar">
        <div className="search-field">
          <Search size={18} />
          <input
            aria-label="جست‌وجوی مسابقه"
            placeholder="جست‌وجوی نام مسابقه یا بازی…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <Button variant="outline" onClick={() => setFilters(!filters)}>
          <SlidersHorizontal /> فیلترها
        </Button>
        <select
          aria-label="مرتب‌سازی"
          className="review-input"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="soon">نزدیک‌ترین شروع</option>
          <option value="new">جدیدترین زمان</option>
          <option value="title">نام مسابقه</option>
        </select>
        <div className="view-switch">
          {[
            { key: "list", icon: List, label: "نمای فهرست" },
            { key: "cards", icon: LayoutGrid, label: "نمای کارت" },
            { key: "calendar", icon: CalendarDays, label: "نمای تقویم" },
          ].map((v) => (
            <Button
              key={v.key}
              size="icon"
              variant={view === v.key ? "default" : "ghost"}
              aria-label={v.label}
              title={v.label}
              onClick={() => setView(v.key)}
            >
              <v.icon />
            </Button>
          ))}
        </div>
      </div>
      {filters && (
        <div className="filter-grid">
          <label>
            بازی
            <select
              value={game}
              onChange={(e) => {
                setGame(e.target.value);
                setPage(0);
              }}
            >
              <option value="all">همه بازی‌ها</option>
              {[...new Set(events.map((e) => e.game))].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
          <label>
            پلتفرم
            <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
              <option value="all">همه پلتفرم‌ها</option>
              {[...new Set(events.map((e) => e.platform))].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label>
            بازه تاریخ
            <select value={date} onChange={(e) => setDate(e.target.value)}>
              <option value="all">همه تاریخ‌ها</option>
              <option value="month">ماه تقویم انتخاب‌شده</option>
            </select>
          </label>
          <label>
            ثبت‌نام
            <select value={organizer} onChange={(e) => setOrganizer(e.target.value)}>
              <option value="all">همه مسابقات مرکز</option>
              <option value="registered">دارای ثبت‌نام</option>
            </select>
          </label>
          <Button
            variant="outline"
            onClick={() => {
              setSaved(`${q}|${status}|${game}|${platform}|${date}`);
              notify("فیلتر برای استفاده در همین صفحه ذخیره شد.");
            }}
          >
            ذخیره فیلتر
          </Button>
          {saved && (
            <Button
              variant="ghost"
              onClick={() => {
                const [a, b, c, d, f] = saved.split("|");
                setQ(a ?? "");
                setStatus(b ?? "all");
                setGame(c ?? "all");
                setPlatform(d ?? "all");
                setDate(f ?? "all");
              }}
            >
              فیلتر ذخیره‌شده
            </Button>
          )}
        </div>
      )}
      <div className="lifecycle-tabs">
        {[
          { key: "all", label: "همه مسابقه‌ها" },
          ...Object.entries(statuses).map(([key, label]) => ({ key, label })),
        ].map((s) => (
          <Button
            key={s.key}
            variant="ghost"
            className={status === s.key ? "selected" : ""}
            onClick={() => {
              setStatus(s.key);
              setPage(0);
            }}
          >
            {s.label}
            <small>
              {faNumber(
                events.filter((e) =>
                  s.key === "all" ? e.status !== "archived" : e.status === s.key,
                ).length,
              )}
            </small>
          </Button>
        ))}
      </div>
      {view === "calendar" ? (
        <div className="center-calendar">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => shiftMonth(-1)} aria-label="ماه قبل">
              <ChevronRight />
            </Button>
            <h2>
              {faNumber(year)}/{faNumber(monthNumber)} · به وقت تهران
            </h2>
            <Button variant="ghost" onClick={() => shiftMonth(1)} aria-label="ماه بعد">
              <ChevronLeft />
            </Button>
          </div>
          <div className="center-calendar-grid">
            {Array.from({ length: jalaaliMonthLength(year, monthNumber) }, (_, i) => i + 1).map(
              (d) => (
                <div key={d}>
                  <strong>{faNumber(d)}</strong>
                  {filtered
                    .filter(
                      (e) =>
                        monthOf(e.startsAt) === month &&
                        Number(isoToJalaliInput(e.startsAt).split(" ")[0].split("/")[2]) === d,
                    )
                    .map((e) => (
                      <Link key={e.id} to="/dashboard/center-tournaments/$id" params={{ id: e.id }}>
                        {e.title}
                      </Link>
                    ))}
                </div>
              ),
            )}
          </div>
        </div>
      ) : view === "cards" ? (
        <div className="tournament-card-grid">
          {rows.map((e) => (
            <article key={e.id} className="tournament-card">
              <span className={`status-pill ${e.status}`}>
                <span />
                {statuses[e.status]}
              </span>
              <Gamepad2 className="text-primary" />
              <h2>{e.title}</h2>
              <p>
                {e.game} · {e.platform}
              </p>
              <p>
                {tehranDate(e.startsAt)} · {tehranTime(e.startsAt)}
              </p>
              <p>
                {faNumber(e.registered)} از {faNumber(e.capacity)} بازیکن
              </p>
              <Button variant="outline" asChild>
                <Link to="/dashboard/center-tournaments/$id" params={{ id: e.id }}>
                  مدیریت مسابقه <ArrowLeft />
                </Link>
              </Button>
            </article>
          ))}
        </div>
      ) : (
        <div className="event-table-wrap recent-section">
          <table className="review-table">
            <thead>
              <tr>
                <th>مسابقه</th>
                <th>وضعیت</th>
                <th>بازیکنان</th>
                <th>زمان شروع · تهران</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id}>
                  <td>
                    <div className="table-event">
                      <span className="mini-game">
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
                    {faNumber(e.registered)} / {faNumber(e.capacity)}
                  </td>
                  <td>
                    {tehranDate(e.startsAt)}
                    <small className="table-time">ساعت {tehranTime(e.startsAt)}</small>
                  </td>
                  <td>
                    <div className="row-actions">
                      <Button variant="ghost" size="sm" asChild>
                        <Link to="/dashboard/center-tournaments/$id" params={{ id: e.id }}>
                          {e.status === "draft" ? "ادامه پیش‌نویس" : "مدیریت"}
                          <ArrowLeft />
                        </Link>
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`کپی ${e.title}`}
                        title="کپی پیش‌نویس"
                        disabled={busy || !["owner", "manager"].includes(role)}
                        onClick={() => void act(e.id, "duplicate")}
                      >
                        <Copy />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`بایگانی ${e.title}`}
                        title="بایگانی"
                        disabled={
                          busy ||
                          !["owner", "manager"].includes(role) ||
                          (e.status !== "draft" &&
                            e.status !== "completed" &&
                            e.status !== "cancelled" &&
                            e.status !== "archived")
                        }
                        onClick={() => {
                          if (
                            window.confirm(
                              e.status === "archived"
                                ? "این مسابقه از بایگانی خارج شود؟"
                                : "این مسابقه بایگانی شود؟",
                            )
                          )
                            void act(e.id, e.status === "archived" ? "unarchive" : "archive");
                        }}
                      >
                        <Archive />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!rows.length && (
        <div className="review-empty">
          <Search size={35} />
          <h3>مسابقه‌ای پیدا نشد</h3>
          <p>فیلترها را تغییر دهید یا مسابقه‌ای بسازید.</p>
          <Button
            disabled={!["owner", "manager"].includes(role)}
            onClick={() => setCreateOpen(true)}
          >
            <Plus /> مسابقه جدید
          </Button>
        </div>
      )}
      <div className="pagination">
        <span>
          {faNumber(filtered.length)} مسابقه · {faNumber(Math.min(page * 10 + 1, filtered.length))}{" "}
          تا {faNumber(Math.min((page + 1) * 10, filtered.length))}
        </span>
        <div>
          <Button
            variant="outline"
            size="icon"
            aria-label="صفحه قبل"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
          >
            <ChevronRight />
          </Button>
          <span>{faNumber(page + 1)}</span>
          <Button
            variant="outline"
            size="icon"
            aria-label="صفحه بعد"
            disabled={(page + 1) * 10 >= filtered.length}
            onClick={() => setPage(page + 1)}
          >
            <ChevronLeft />
          </Button>
        </div>
      </div>
    </>
  );
}
