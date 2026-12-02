import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, Ban, CalendarClock, Clock3, Gamepad2, LockKeyhole, MapPin, ShieldCheck, Trophy } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toPersianDigits } from "@/lib/format";
import type { ChallengeCommand, ChallengeHubPageData, ChallengeItem, ChallengeLifecycle, ChallengeOutcome } from "@/lib/challenge-hub-contract";

const lifecyclePresentation: Record<ChallengeLifecycle, { label: string; className: string }> = {
  "invitation-pending": { label: "در انتظار پاسخ", className: "bg-primary/15 text-primary" },
  "invitation-expired": { label: "مهلت پایان یافته", className: "bg-elevated text-muted-foreground" },
  "invitation-declined": { label: "رد شده", className: "bg-elevated text-muted-foreground" },
  accepted: { label: "پذیرفته‌شده", className: "bg-success/15 text-success" },
  "match-ready": { label: "مسابقه آماده است", className: "bg-secondary/15 text-secondary" },
  "awaiting-result": { label: "در انتظار نتیجه", className: "bg-warning/15 text-warning" },
  "action-required": { label: "نیازمند اقدام", className: "bg-warning/15 text-warning" },
  completed: { label: "پایان‌یافته", className: "bg-success/15 text-success" },
  cancelled: { label: "لغوشده", className: "bg-elevated text-muted-foreground" },
};

const outcomePresentation: Record<ChallengeOutcome, { label: string; className: string }> = {
  win: { label: "برد", className: "text-success" },
  loss: { label: "باخت", className: "text-destructive" },
  draw: { label: "مساوی", className: "text-muted-foreground" },
  void: { label: "باطل‌شده", className: "text-muted-foreground" },
};

export function ChallengeSummaryCard({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  return <div className="rounded-2xl border border-border bg-card p-4"><div className="flex items-center justify-between gap-3"><span className="text-xs font-bold text-muted-foreground">{label}</span><span className="text-primary" aria-hidden="true">{icon}</span></div><p className="mt-3 font-mono-num text-2xl font-black" dir="ltr">{toPersianDigits(value)}</p></div>;
}

export function ChallengeAccessCard({
  data,
}: {
  data: ChallengeHubPageData;
}) {
  const { access } = data;

  const total = access.requiredFinalizedMatches;
  const completed = access.finalizedValidMatches;
  const remaining = Math.max(0, total - completed);
  const progress = total > 0
    ? Math.min(100, Math.max(0, completed / total * 100))
    : 0;

  const unlocked = access.unlocked;

  return (
    <section
      dir="rtl"
      data-challenge-access-elite="true"
      aria-labelledby="challenge-access-title"
      className="relative isolate overflow-hidden rounded-2xl border border-violet-400/20 bg-[#120e1c] p-3 text-white sm:rounded-3xl sm:p-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background: unlocked
            ? "radial-gradient(ellipse at 85% 0%,#10b98120,transparent 65%)"
            : "radial-gradient(ellipse at 85% 0%,#a855f725,transparent 65%)",
        }}
      />

      <div className="grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <div className="relative grid size-[72px] shrink-0 place-items-center sm:size-28">

            <svg viewBox="0 0 100 110"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full">
              <path
                d="M50 3L95 29L89 78L50 107L11 78L5 29Z"
                fill={unlocked ? "#164637" : "#34204e"}
                stroke={unlocked ? "#6ee7b7" : "#c4b5fd"}
                strokeWidth="2"
              />
              <path
                d="M50 12L83 34L78 72L50 95L22 72L17 34Z"
                fill="#171120"
                stroke={unlocked ? "#34d399" : "#8b5cf6"}
              />
              <path
                d="M4 23L16 8L30 13L17 25ZM96 23L84 8L70 13L83 25Z"
                fill={unlocked ? "#a7f3d0" : "#d8b4fe"}
              />
              <path
                d="M30 84L50 103L70 84"
                fill="none"
                stroke={unlocked ? "#6ee7b7" : "#c4b5fd"}
                strokeWidth="2"
              />
            </svg>

            {unlocked ? (
              <ShieldCheck className="relative size-8 text-emerald-300 sm:size-12"/>
            ) : (
              <LockKeyhole className="relative size-8 text-violet-200 sm:size-12"/>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p dir="ltr"
              className="text-right text-[9px] font-black tracking-wider text-violet-300">
              CHALLENGE ACCESS
            </p>

            <h2 id="challenge-access-title"
              className="mt-2 text-base font-black sm:text-xl">
              {unlocked ? "دروازه رقابت باز است" : "مسیر ورود به رقابت مستقیم"}
            </h2>

            <p className="mt-2 text-[11px] leading-6 text-slate-400 sm:text-xs">
              {unlocked
                ? access.canCreate
                  ? "می‌توانی برای بازیکنان واجد شرایط دعوت چالش ارسال کنی."
                  : "دسترسی باز شده؛ در حال حاضر امکان ایجاد دعوت فراهم نیست."
                : `برای فعال شدن چالش‌ها ${toPersianDigits(remaining)} مسابقه معتبر دیگر لازم است.`}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-black/20 p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-violet-200">
              پیشرفت فعال‌سازی
            </p>

            <p dir="ltr" className="text-sm font-black tabular-nums">
              {toPersianDigits(Math.min(completed, total))}
              {" / "}
              {toPersianDigits(total)}
            </p>
          </div>

          <div
            dir="ltr"
            role="progressbar"
            aria-label="پیشرفت فعال‌سازی چالش"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={Math.min(completed, total)}
            className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-700 via-violet-400 to-cyan-200"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-2 text-[10px] text-slate-400">
            فقط مسابقات نهایی معتبر محاسبه می‌شوند.
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-white/5 p-2 text-center">
              <p className="text-[10px] text-slate-400">مسابقات معتبر</p>
              <p className="mt-1 text-lg font-black">
                {toPersianDigits(completed)}
              </p>
            </div>

            <div className="rounded-lg bg-white/5 p-2 text-center">
              <p className="text-[10px] text-slate-400">Elo چالش</p>
              <p className="mt-1 text-lg font-black text-violet-200">
                {access.challengeRating === null
                  ? "—"
                  : toPersianDigits(access.challengeRating)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {!unlocked && (
        <Button
          asChild
          variant="outline"
          className="mt-3 min-h-10 w-full border-violet-400/20 bg-violet-400/10 text-xs text-violet-200 hover:bg-violet-400/20 sm:w-auto"
        >
          <Link to="/dashboard/matches">
            مشاهده مسابقات من
            <ArrowLeft aria-hidden="true"/>
          </Link>
        </Button>
      )}
    </section>
  );
}

function NavigationButton({ item }: { item: ChallengeItem }) {
  const target = item.navigationTarget;
  if (!target) return null;
  if (target.kind === "my-matches") return <Button asChild className="min-h-11 flex-1"><Link to="/dashboard/matches">مشاهده مسابقات <ArrowLeft aria-hidden="true" /></Link></Button>;
  if (target.kind === "result-submission") return <Button asChild className="min-h-11 flex-1"><Link to="/matches/$id/result" params={{ id: target.matchId }}>ثبت یا بررسی نتیجه <ArrowLeft aria-hidden="true" /></Link></Button>;
  return <Button asChild className="min-h-11 flex-1"><Link to="/matches/$id/dispute" params={{ id: target.matchId }}>مشاهده اعتراض <ArrowLeft aria-hidden="true" /></Link></Button>;
}

export function ChallengeCard({ item, pendingKey, onCommand, onConfirm }: { item: ChallengeItem; pendingKey: string | null; onCommand: (item: ChallengeItem, command: ChallengeCommand) => void; onConfirm: (item: ChallengeItem, command: "decline" | "cancel") => void }) {
  const presentation = lifecyclePresentation[item.lifecycle];
  const result = item.result ? outcomePresentation[item.result.outcome] : null;
  const isPending = pendingKey?.startsWith(`${item.challengeId}:`) ?? false;
  const isInvitation = item.lifecycle.startsWith("invitation");

  return <li data-challenge-card="elite" className={cn("relative flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card p-3 shadow-sm sm:p-5", item.actionRequiredLabel ? "border-warning/40" : "border-border")}>
    <div className="flex min-w-0 items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><Avatar className="size-10 shrink-0 rounded-xl border-2 border-violet-400/30 sm:size-12"><AvatarFallback className="bg-primary/15 font-mono-num text-xs font-black text-primary">{item.opponent.avatarInitials}</AvatarFallback></Avatar><div className="min-w-0"><p className="truncate text-sm font-black" dir="ltr">{item.opponent.gamerTag}</p><p className="mt-1 truncate text-[11px] text-muted-foreground">{item.game.name}</p></div></div><span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[10px] font-black", presentation.className)}>{item.statusLabel || presentation.label}</span></div>
    <dl className="mt-3 grid min-w-0 grid-cols-2 gap-2 rounded-xl border border-violet-400/10 bg-violet-500/[0.035] p-3 text-xs [&>div]:min-w-0 [&_dd]:break-words"><div><dt className="text-[10px] text-muted-foreground">نوع دعوت</dt><dd className="mt-1 font-bold">{item.direction === "incoming" ? "دریافتی" : "ارسال‌شده"}</dd></div><div><dt className="text-[10px] text-muted-foreground">فرمت مسابقه</dt><dd className="mt-1 font-bold" dir="ltr">{item.format.label}</dd></div><div><dt className="text-[10px] text-muted-foreground">زمان ایجاد</dt><dd className="mt-1 font-bold">{item.createdAtLabel}</dd></div><div><dt className="text-[10px] text-muted-foreground">امتیاز چالش حریف</dt><dd className="mt-1 font-mono-num font-bold text-secondary" dir="ltr">{item.opponent.challengeRating === null ? "ثبت نشده" : toPersianDigits(item.opponent.challengeRating)}</dd></div></dl>
    {item.responseDeadlineLabel ? <p className={cn("mt-3 flex items-center gap-2 text-xs", item.lifecycle === "invitation-expired" ? "text-muted-foreground" : "text-warning")}><Clock3 className="h-4 w-4" aria-hidden="true" /> مهلت پاسخ: {item.responseDeadlineLabel}</p> : null}
    {item.note ? <blockquote className="mt-3 rounded-xl border-s-2 border-primary bg-primary/8 p-3 text-xs leading-6 text-muted-foreground">«{item.note}»</blockquote> : null}
    {item.match ? <div className="mt-3 space-y-2 rounded-xl border border-border p-3 text-xs">{item.match.startsAtLabel ? <p className="flex items-center gap-2"><CalendarClock className="h-4 w-4 text-primary" aria-hidden="true" /> {item.match.startsAtLabel}</p> : null}{item.match.venueLabel ? <p className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-4 w-4" aria-hidden="true" /> {item.match.venueLabel}</p> : null}{item.match.contextLabel ? <p className="flex items-center gap-2 text-muted-foreground"><Gamepad2 className="h-4 w-4" aria-hidden="true" /> {item.match.contextLabel}</p> : null}</div> : null}
    {item.actionRequiredLabel ? <div className="mt-3 flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/8 p-3" role="status"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" /><div><p className="text-xs font-black text-warning">نیازمند توجه</p><p className="mt-1 text-[11px] leading-5 text-muted-foreground">{item.actionRequiredLabel}</p></div></div> : null}
    {item.result && result ? <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-elevated/60 p-3.5"><div className="flex items-center gap-2"><Trophy className={cn("h-4 w-4", result.className)} aria-hidden="true" /><div><p className={cn("text-xs font-black", result.className)}>{result.label}</p><p className="mt-0.5 text-[10px] text-muted-foreground">{item.result.completedAtLabel}</p></div></div><div className="text-left"><p className="font-mono-num text-lg font-black" dir="ltr">{item.result.scoreLabel ?? "—"}</p>{item.result.ratingDelta !== null ? <p className={cn("mt-0.5 font-mono-num text-xs font-black", item.result.ratingDelta > 0 ? "text-success" : item.result.ratingDelta < 0 ? "text-destructive" : "text-muted-foreground")} dir="ltr">{item.result.ratingDelta > 0 ? "+" : ""}{toPersianDigits(item.result.ratingDelta)} امتیاز چالش</p> : null}</div></div> : null}
    <div className="mt-auto flex flex-wrap gap-2 pt-3 [&>*]:min-w-0">{item.allowedCommands.includes("accept") ? <Button className="min-h-11 flex-1" disabled={isPending} onClick={() => onCommand(item, "accept")}>{isPending ? "در حال ثبت..." : "پذیرفتن چالش"}</Button> : null}{item.allowedCommands.includes("decline") ? <Button variant="outline" className="min-h-11 flex-1" disabled={isPending} onClick={() => onConfirm(item, "decline")}>رد کردن</Button> : null}{item.allowedCommands.includes("cancel") ? <Button variant="outline" className="min-h-11 flex-1" disabled={isPending} onClick={() => onConfirm(item, "cancel")}>لغو دعوت</Button> : null}<NavigationButton item={item} />{isInvitation && item.allowedCommands.length === 0 && !item.navigationTarget ? <p className="flex min-h-11 flex-1 items-center justify-center rounded-lg bg-elevated px-4 text-xs font-bold text-muted-foreground"><Ban className="me-2 h-4 w-4" aria-hidden="true" /> این دعوت دیگر قابل اقدام نیست</p> : null}</div>
  </li>;
}

