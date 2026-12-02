import { Link, type LinkProps } from "@tanstack/react-router";
import { AlertTriangle, LockKeyhole, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/* ---------- Compact page chrome shared by every dashboard page ---------- */

export function PageHeader({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <h1 className="flex items-center gap-2 text-lg font-black leading-none sm:text-xl">
          <span aria-hidden="true" className="h-4 w-1 rounded-full bg-gradient-brand" />
          {title}
        </h1>
        {hint && <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{hint}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

export type StatItem = {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  tone?: string;
};

const statColumns = {
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
} as const;

export function StatStrip({ items, columns = 4 }: { items: StatItem[]; columns?: 2 | 3 | 4 | 5 }) {
  return (
    <div className={`tile grid gap-px overflow-hidden bg-border ${statColumns[columns]}`}>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.label} className="flex min-w-0 items-center gap-2.5 bg-card px-3 py-2.5">
            {Icon && (
              <span
                aria-hidden="true"
                className={`grid size-8 shrink-0 place-items-center rounded-lg ${item.tone ?? "bg-primary/10 text-primary"}`}
              >
                <Icon className="size-4" />
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-muted-foreground">
                {item.label}
              </p>
              <p className="font-mono-num text-base font-black leading-tight" dir="ltr">
                {item.value}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`h-8 shrink-0 rounded-full border px-3 text-[11px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
        active
          ? "border-primary/50 bg-primary/15 text-primary"
          : "border-border bg-elevated text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

export function CompactSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 w-full min-w-0 rounded-lg border border-border bg-elevated px-2.5 text-xs font-bold outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25"
      >
        {children}
      </select>
    </label>
  );
}

export function GhostButton({
  onClick,
  disabled,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[11px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45"
    >
      {children}
    </button>
  );
}

export function Pager({
  prevLabel = "قبلی",
  nextLabel = "بعدی",
  onPrev,
  onNext,
  canPrev,
  canNext,
  status,
}: {
  prevLabel?: string;
  nextLabel?: string;
  onPrev: () => void;
  onNext: () => void;
  canPrev: boolean;
  canNext: boolean;
  status: ReactNode;
}) {
  return (
    <nav className="tile flex items-center justify-between gap-2 p-2" aria-label="صفحه‌بندی">
      <button
        type="button"
        onClick={onPrev}
        disabled={!canPrev}
        className="inline-flex h-8 items-center rounded-lg border border-border bg-elevated px-3 text-[11px] font-bold disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {prevLabel}
      </button>
      <span className="px-2 text-[11px] text-muted-foreground" aria-live="polite">
        {status}
      </span>
      <button
        type="button"
        onClick={onNext}
        disabled={!canNext}
        className="inline-flex h-8 items-center rounded-lg border border-border bg-elevated px-3 text-[11px] font-bold disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {nextLabel}
      </button>
    </nav>
  );
}

export function SectionCard({
  title,
  action,
  children,
  className = "",
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`tile p-4 ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[13px] font-bold">
          <span aria-hidden="true" className="h-3.5 w-1 rounded-full bg-gradient-brand" />
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function EmptyState({
  text,
  ctaLabel,
  ctaTo,
  onClickCta,
}: {
  text: string;
  ctaLabel?: string;
  ctaTo?: LinkProps["to"];
  onClickCta?: () => void;
}) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-elevated/40 p-4 text-center">
      <p className="text-sm text-muted-foreground">{text}</p>
      {ctaLabel && ctaTo && (
        <Link
          to={ctaTo}
          className="mt-3 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-xs font-bold text-primary-foreground"
        >
          {ctaLabel}
        </Link>
      )}
      {ctaLabel && onClickCta && (
        <button
          type="button"
          onClick={onClickCta}
          className="mt-3 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-xs font-bold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {ctaLabel}
        </button>
      )}
    </div>
  );
}

function Bar({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-elevated ${className}`} />;
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <Bar className="h-24 w-full" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Bar key={i} className="h-28 w-full" />
        ))}
      </div>
      <Bar className="h-40 w-full" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Bar className="h-56 w-full" />
        <Bar className="h-56 w-full" />
      </div>
      <Bar className="h-64 w-full" />
    </div>
  );
}

export function DashboardErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="grid place-items-center rounded-2xl border border-border bg-card p-10 text-center">
      <AlertTriangle className="h-8 w-8 text-warning" aria-hidden="true" />
      <h2 className="mt-4 text-base font-black">اطلاعات داشبورد بارگذاری نشد</h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        ارتباط با سرویس مسابقات برقرار نشد. چند لحظه بعد دوباره تلاش کن.
      </p>
      <button
        type="button"
        onClick={() => (onRetry ? onRetry() : window.location.reload())}
        className="mt-5 inline-flex h-11 items-center rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground"
      >
        تلاش دوباره
      </button>
    </div>
  );
}

export function SessionExpiredState() {
  return (
    <div className="grid place-items-center rounded-2xl border border-border bg-card p-10 text-center">
      <LockKeyhole className="h-8 w-8 text-primary" aria-hidden="true" />
      <h2 className="mt-4 text-base font-black">نشست شما منقضی شده است</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        برای ادامه، دوباره وارد حساب بازیکن خود شو.
      </p>
      <Link
        to="/login"
        className="mt-5 inline-flex h-11 items-center rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground"
      >
        ورود دوباره
      </Link>
    </div>
  );
}

