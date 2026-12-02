import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Share2,
  CalendarDays,
  Users,
  Clock,
  Gamepad2,
  ArrowLeft,
  Play,
  Flag,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReview } from "./review-context";
import { useEvent } from "./use-event";
import { Bracket } from "./bracket";
import { Participants, Operations } from "./operations";
import { EventFinance } from "./event-finance";
import { organizerRequest } from "@/lib/organizer-api";
import { tehranDate, tehranTime, money, faNumber } from "@/lib/organizer-review/rules";
const labels: Record<string, string> = {
  registration_open: "ثبت‌نام باز",
  filling: "در حال تکمیل",
  registration_closed: "ثبت‌نام بسته",
  check_in: "اعلام حضور",
  in_progress: "در حال برگزاری",
  completed: "پایان‌یافته",
  cancelled: "لغوشده",
  upcoming: "آینده",
};
const next: Record<string, [string, string]> = {
  registration_open: ["registration_closed", "بستن ثبت‌نام"],
  filling: ["registration_closed", "بستن ثبت‌نام"],
  registration_closed: ["check_in", "فعال‌کردن حضور"],
  check_in: ["in_progress", "شروع مسابقه"],
  in_progress: ["completed", "پایان مسابقه"],
};
export function EventDetail({ id }: { id: string }) {
  const { notify, setEditingDraft, setCreateOpen } = useReview();
  const state = useEvent(id);
  const [tab, setTab] = useState("overview");
  const t = state.data?.tournament;
  if (state.loading)
    return (
      <div role="status" className="review-empty">
        در حال دریافت مسابقه…
      </div>
    );
  if (!t)
    return (
      <div className="review-empty">
        <h1>مسابقه دریافت نشد</h1>
        <p role="alert">{state.error}</p>
        <Button onClick={() => void state.load()}>تلاش دوباره</Button>
      </div>
    );
  const startAt = Date.parse(t.startsAt);
  const remaining = Math.max(0, Math.ceil((startAt - state.now) / 1000));
  const startBlocked = t.lifecycle === "check_in" && (!Number.isFinite(startAt) || remaining > 0 || !state.bracketReady || !state.bracket?.rounds.length);
  const finishBlocked = t.lifecycle === "in_progress" && (!state.bracketReady || !state.bracket?.standings.complete);
  const action = (command: string) =>
    state.act(() =>
      organizerRequest(`center-admin/tournaments/${id}/actions/`, "POST", { command }),
    );
  return (
    <>
      <Link className="back-link" to="/dashboard/center/tournaments">
        <ArrowRight size={16} />
        بازگشت به مسابقه‌ها
      </Link>
      <div className="page-heading">
        <div>
          <span
            className={`status-pill ${t.lifecycle === "in_progress" ? "live" : !t.published ? "draft" : "open"}`}
          >
            {!t.published ? "پیش‌نویس" : labels[t.lifecycle]}
          </span>
          <h1>{t.title}</h1>
          <p>
            {t.gameName || t.gameId} · {t.gamePlatform} · {t.mode === "solo" ? "انفرادی" : "تیمی"} ·{" "}
            {t.formatLabel}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={!t.published}
            onClick={async () => {
              try {
                const url = `${location.origin}/tournaments/${t.slug}`;
                if (navigator.share) await navigator.share({ title: t.title, url });
                else {
                  await navigator.clipboard.writeText(url);
                  notify("پیوند عمومی مسابقه کپی شد.");
                }
              } catch {
                notify("اشتراک‌گذاری انجام نشد.");
              }
            }}
          >
            <Share2 />
            اشتراک مسابقه
          </Button>
          {!t.published && state.canEdit && !t.receipts.length && (
            <Button
              onClick={() => {
                setEditingDraft(t);
                setCreateOpen(true);
              }}
            >
              ویرایش پیش‌نویس
            </Button>
          )}
        </div>
      </div>
      <div className="desk-summary">
        <span>
          <CalendarDays />
          {tehranDate(t.startsAt)}
        </span>
        <span>
          <Clock />
          {tehranTime(t.startsAt)} · به وقت تهران
        </span>
        <span>
          <Users />
          {faNumber(t.registeredCount)} از {faNumber(t.capacity)}{" "}
          {t.mode === "team" ? "تیم" : "نفر"}
        </span>
        <span>
          <Gamepad2 />
          {t.formatLabel}
        </span>
      </div>
      <div className="lifecycle-tabs" role="tablist" aria-label="بخش‌های مدیریت مسابقه">
        {[
          { key: "overview", label: "خلاصه مسابقه" },
          { key: "participants", label: "بازیکنان و حضور" },
          { key: "bracket", label: "جدول بازی‌ها" },
          { key: "operations", label: "اجرای مسابقه" },
          { key: "finance", label: "مالی و جایزه‌ها" },
        ].map((item) => (
          <Button
            key={item.key}
            role="tab"
            aria-selected={tab === item.key}
            variant="ghost"
            className={tab === item.key ? "selected" : ""}
            onClick={() => { setTab(item.key); if (item.key === "overview") void state.load(); }}
          >
            {item.label}
          </Button>
        ))}
      </div>
      {state.error && (
        <p role="alert" className="review-info text-destructive">
          {state.error}
        </p>
      )}
      {tab === "participants" ? (
        <Participants tournamentId={id} />
      ) : tab === "bracket" ? (
        <Bracket tournamentId={id} />
      ) : tab === "operations" ? (
        <Operations tournamentId={id} />
      ) : tab === "finance" ? (
        <EventFinance tournamentId={id} />
      ) : (
        <>
          <div className="finance-facts">
            <div>
              <h3>ورودی هر بازیکن</h3>
              <strong>{t.entryFee ? money(t.entryFee) : "بدون ورودی"}</strong>
            </div>
            <div>
              <h3>جایزه اعلامی</h3>
              <strong>
                {t.prizes.length
                  ? money(t.prizes.reduce((sum, p) => sum + p.amount, 0))
                  : "بدون جایزه"}
              </strong>
            </div>
            <div>
              <h3>سهم انتشار</h3>
              <strong>{money(t.commission)}</strong>
              <p>
                {t.commissionState === "paid"
                  ? "تسویه شده"
                  : "اعتبار انتشار یا پرداخت تأییدشده لازم است"}
              </p>
            </div>
          </div>
          <section className="settings-band">
            <h2>اقدام بعدی</h2>
            <p>
              {!t.published
                ? "زمان و شرایط را بررسی و با اعتبار موجود منتشر کنید."
                : t.lifecycle === "in_progress"
                  ? "بازی‌ها را اجرا و نتیجهٔ هر بازی را در میز مسابقه ثبت کنید."
                  : "ثبت‌نام‌ها و حضور را بررسی و چیدمان جدول را تأیید کنید."}
            </p>
            {t.lifecycle === "check_in" && Number.isFinite(startAt) && remaining > 0 && (
              <p className="review-info">شروع مسابقه از {tehranTime(t.startsAt)} به وقت تهران فعال می‌شود. زمان باقی‌مانده: {faNumber(Math.floor(remaining / 60))} دقیقه و {faNumber(remaining % 60)} ثانیه. ساخت جدول پیش از شروع مجاز است.</p>
            )}
            {t.lifecycle === "check_in" && (!state.bracketReady || !state.bracket?.rounds.length) && (
              <p className="review-info">ابتدا جدول بازیکنان حاضر را بررسی کنید؛ اگر جدول دریافت نشده آن را تازه کنید.</p>
            )}
            {finishBlocked && <p className="review-info">پس از ثبت نهایی همه نتایج، پایان مسابقه فعال می‌شود.</p>}
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setTab("participants")}>
                <Users />
                بررسی بازیکنان
              </Button>
              <Button variant="outline" onClick={() => setTab("bracket")}>
                جدول بازی‌ها
                <ArrowLeft />
              </Button>
              {state.canEdit &&
                (!t.published ? (
                  <Button disabled={state.busy} onClick={() => void action("publish")}>
                    انتشار مسابقه
                  </Button>
                ) : (
                  next[t.lifecycle] && (
                    <Button
                      disabled={state.busy || startBlocked || finishBlocked}
                      onClick={() => {
                        if (window.confirm(`${next[t.lifecycle][1]} انجام شود؟`))
                          void action(next[t.lifecycle][0]);
                      }}
                    >
                      <Play />
                      {next[t.lifecycle][1]}
                    </Button>
                  )
                ))}
              {state.canEdit &&
                t.published &&
                !["completed", "cancelled", "in_progress"].includes(t.lifecycle) && (
                  <Button
                    variant="outline"
                    disabled={state.busy}
                    onClick={() => {
                      if (window.confirm("مسابقه لغو شود؟ تسویهٔ ورودی‌ها با مرکز است."))
                        void action("cancelled");
                    }}
                  >
                    لغو مسابقه
                  </Button>
                )}
            </div>
          </section>
          <section className="settings-band">
            <h2>زمان‌بندی و قوانین</h2>
            {[
              ["پایان ثبت‌نام", t.registrationClosesAt],
              ["شروع حضور", t.checkInOpensAt],
              ["شروع مسابقه", t.startsAt],
            ].map(([label, date]) => (
              <p key={label}>
                {label}: {date ? `${tehranDate(date)} · ${tehranTime(date)}` : "ثبت نشده"}
              </p>
            ))}
            <details>
              <summary>معرفی و قوانین مسابقه</summary>
              <p>{t.description}</p>
              {t.rules.map((rule, i) => (
                <p key={i}>
                  {faNumber(i + 1)}. {rule}
                </p>
              ))}
            </details>
            <details>
              <summary>شرایط ورودی، لغو و جوایز</summary>
              <p className="whitespace-pre-wrap">{t.terms}</p>
            </details>
          </section>
        </>
      )}
    </>
  );
}
