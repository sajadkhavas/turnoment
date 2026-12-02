import { useState } from "react";
import { avatarSource } from "@/lib/player-avatar";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Crown,
  Gamepad2,
  Radio,
  ShieldCheck,
  Swords,
  Trophy,
} from "lucide-react";
import type {
  ChallengeProgress,
  CompetitiveSnapshot,
  NextAction,
  PlayerIdentitySummary,
} from "@/lib/dashboard-data";
import { formatNumber, toPersianDigits } from "@/lib/format";
import { SectionCard } from "./dashboard-states";

export function PlayerDashboardHeader({ identity }: { identity: PlayerIdentitySummary }) {
  const photo = avatarSource(identity.avatarUrl);
  const [failedPhoto, setFailedPhoto] = useState<string>();
  return (
    <header className="tile tile-glow relative flex items-center gap-4 overflow-hidden p-4 sm:p-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 end-0 h-40 w-40 rounded-full bg-primary/25 blur-3xl"
      />
      {photo && photo !== failedPhoto ? (
        <img
          src={photo}
          alt=""
          width={56}
          height={56}
          className="size-14 shrink-0 rounded-2xl object-cover ring-2 ring-primary/40"
          onError={() => setFailedPhoto(photo)}
        />
      ) : (
        <span
          aria-hidden="true"
          className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-brand text-base font-black text-primary-foreground"
        >
          {identity.avatarInitials}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">سلام، {identity.displayName} 👋</p>
        <h1 className="mt-0.5 truncate text-lg font-black sm:text-xl" dir="ltr">
          {identity.gamerTag}
        </h1>
        <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-success">
          <ShieldCheck className="h-3 w-3" aria-hidden="true" /> {identity.statusLabel}
        </span>
      </div>
      {identity.username ? (
        <Link
          to="/players/$username"
          params={{ username: identity.username }}
          className="relative inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-border bg-background/50 px-3 text-xs font-bold hover:border-primary/50"
        >
          پروفایل <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      ) : (
        <Link
          to="/dashboard/profile"
          className="relative inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-border bg-background/50 px-3 text-xs font-bold hover:border-primary/50"
        >
          پروفایل <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      )}
    </header>
  );
}

function StatCard({
  label,
  value,
  sub,
  accent,
  icon: Icon,
}: {
  label: string;
  value: string;
  sub?: string;
  accent: string;
  icon: typeof Trophy;
}) {
  return (
    <div className="tile p-3.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-muted-foreground">{label}</span>
        <Icon className={`h-4 w-4 ${accent}`} aria-hidden="true" />
      </div>
      <div className={`mt-2 font-mono-num text-2xl font-black leading-none ${accent}`} dir="ltr">
        {value}
      </div>
      {sub && <div className="mt-1.5 truncate text-[10px] text-muted-foreground">{sub}</div>}
    </div>
  );
}

export function CompetitiveSnapshotCards({ snapshot }: { snapshot: CompetitiveSnapshot }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        icon={Trophy}
        label="امتیاز مسابقات"
        value={snapshot.tournamentRating === null ? "—" : formatNumber(snapshot.tournamentRating)}
        sub={
          snapshot.tournamentRank === null
            ? "بدون رتبه"
            : `رتبه #${toPersianDigits(snapshot.tournamentRank)}`
        }
        accent="text-primary"
      />
      <StatCard
        icon={Swords}
        label="امتیاز چالش"
        value={snapshot.challengeRating === null ? "—" : formatNumber(snapshot.challengeRating)}
        accent="text-secondary"
      />
      <StatCard
        icon={Gamepad2}
        label="مسابقه‌ها"
        value={formatNumber(snapshot.finalizedMatches)}
        accent="text-foreground"
      />
      <StatCard
        icon={Crown}
        label="قهرمانی‌ها"
        value={formatNumber(snapshot.tournamentWins)}
        accent="text-warning"
      />
    </div>
  );
}

export function ChallengeProgressCard({ progress }: { progress: ChallengeProgress }) {
  const remaining = Math.max(progress.requiredMatches - progress.finalizedMatches, 0);
  const percent = Math.min(
    100,
    Math.round((progress.finalizedMatches / progress.requiredMatches) * 100),
  );
  const r = 26;
  const c = 2 * Math.PI * r;

  return (
    <SectionCard title="فعال‌سازی چالش">
      <div className="flex items-center gap-4">
        <div className="relative size-16 shrink-0">
          <svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden="true">
            <circle cx="32" cy="32" r={r} fill="none" stroke="var(--elevated)" strokeWidth="6" />
            <circle
              cx="32"
              cy="32"
              r={r}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c - (c * percent) / 100}
              className="transition-all duration-700"
            />
          </svg>
          <span className="absolute inset-0 grid place-items-center font-mono-num text-sm font-black">
            {toPersianDigits(percent)}٪
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold">
            {progress.unlocked ? "چالش فعال است ⚡" : `${toPersianDigits(remaining)} مسابقه مانده`}
          </p>
          <p className="mt-1 font-mono-num text-xs text-muted-foreground" dir="ltr">
            {progress.finalizedMatches} / {progress.requiredMatches}
          </p>
        </div>
      </div>
    </SectionCard>
  );
}

const toneStyles: Record<NextAction["tone"], { wrap: string; badge: string; icon: typeof Trophy }> =
  {
    primary: {
      wrap: "border-primary/40 bg-primary/8",
      badge: "bg-primary/20 text-primary",
      icon: CalendarClock,
    },
    warning: {
      wrap: "border-warning/45 bg-warning/8",
      badge: "bg-warning/20 text-warning",
      icon: AlertTriangle,
    },
    live: {
      wrap: "border-secondary/45 bg-secondary/8",
      badge: "bg-secondary/20 text-secondary",
      icon: Radio,
    },
    muted: {
      wrap: "border-border bg-card",
      badge: "bg-elevated text-muted-foreground",
      icon: Swords,
    },
  };

export function NextActionCard({ action }: { action: NextAction }) {
  const tone = toneStyles[action.tone];
  const Icon = tone.icon;

  return (
    <section
      className={`grid grid-cols-[32px_minmax(0,1fr)] items-start gap-2 rounded-lg border p-3 ${tone.wrap}`}
      aria-labelledby="next-action-title"
    >
      <span
        className={`grid size-8 shrink-0 place-items-center rounded-md ${tone.badge}`}
        aria-hidden="true"
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="next-action-title" className="text-sm font-black sm:text-base">
          {action.title}
        </h2>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{action.description}</p>

        {action.meta.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {action.meta.slice(0, 2).map((m) => (
              <li
                key={m}
                className="rounded-full border border-border bg-background/40 px-2.5 py-1 text-[11px] text-muted-foreground"
              >
                {m}
              </li>
            ))}
          </ul>
        )}
      </div>
      {action.kind !== "none" && (
        <a
          href={
            action.ctaHref.startsWith("/") && !action.ctaHref.startsWith("//")
              ? action.ctaHref
              : "/dashboard"
          }
          className="col-span-2 inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-brand px-4 text-sm font-bold text-primary-foreground transition-transform hover:-translate-y-0.5"
        >
          {action.ctaLabel} <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </a>
      )}
    </section>
  );
}

export function RatingTrend({ history }: { history: number[] }) {
  if (history.length < 2) return null;
  const min = Math.min(...history);
  const max = Math.max(...history);
  const span = Math.max(max - min, 1);
  const points = history
    .map((v, i) => `${(i / (history.length - 1)) * 100},${40 - ((v - min) / span) * 34 - 3}`)
    .join(" ");

  return (
    <SectionCard title="روند امتیاز">
      <svg
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="h-16 w-full"
        role="img"
        aria-label={`روند امتیاز مسابقات، از ${min} تا ${max}`}
      >
        <polyline
          points={points}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </SectionCard>
  );
}

