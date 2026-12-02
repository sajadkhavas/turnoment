import { PushNotificationControls } from "./push-notification-controls";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Bell,
  Check,
  CheckCheck,
  Gamepad2,
  ShieldCheck,
  Swords,
  Trophy,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type {
  NotificationKindFilter,
  NotificationsPageData,
  NotificationStateFilter,
  NotificationTarget,
  PlayerNotification,
} from "@/lib/player-notifications-contract";
import { toPersianDigits } from "@/lib/format";
import {
  CompactSelect,
  EmptyState,
  FilterChip,
  GhostButton,
  PageHeader,
  Pager,
  StatStrip,
} from "./dashboard-states";

const stateFilters: Array<{ value: NotificationStateFilter; label: string }> = [
  { value: "all", label: "همه" },
  { value: "unread", label: "خوانده‌نشده" },
  { value: "read", label: "خوانده‌شده" },
];

const kindFilters: Array<{ value: NotificationKindFilter; label: string }> = [
  { value: "all", label: "همه موضوع‌ها" },
  { value: "tournament", label: "تورنومنت" },
  { value: "match", label: "Match" },
  { value: "challenge", label: "چالش" },
  { value: "account", label: "حساب" },
  { value: "system", label: "سیستم" },
];

const kindPresentation: Record<
  PlayerNotification["kind"],
  { label: string; icon: LucideIcon; className: string }
> = {
  tournament: { label: "تورنومنت", icon: Trophy, className: "text-warning bg-warning/10" },
  match: { label: "Match", icon: Gamepad2, className: "text-primary bg-primary/10" },
  challenge: { label: "چالش", icon: Swords, className: "text-secondary bg-secondary/10" },
  account: { label: "حساب", icon: UserRound, className: "text-success bg-success/10" },
  system: { label: "سیستم", icon: ShieldCheck, className: "text-muted-foreground bg-elevated" },
};

function formatDateTime(value: string) {
  try {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function targetLabel(target: NotificationTarget) {
  switch (target.kind) {
    case "my-challenges":
      return "چالش‌های من";
    case "my-prizes": return "جوایز و رسیدها";
    case "my-center": return "پنل گیم‌نت";
    case "platform-finance": return "بررسی مالی";
    case "my-teams":
      return "تیم‌های من";
    case "my-achievements":
      return "دستاوردها";
    case "my-tournaments":
      return "مسابقات من";
    case "my-matches":
      return "Matchهای من";
    case "tournament-detail":
      return "مشاهده تورنومنت";
    case "result-submission":
      return "ثبت نتیجه Match";
    case "match-dispute":
      return "مشاهده اعتراض";
    case "player-profile":
      return "مشاهده پروفایل";
  }
}

function NotificationTargetLink({ target }: { target: NotificationTarget }) {
  const className =
    "inline-flex h-8 items-center justify-center rounded-lg border border-border bg-elevated px-2.5 text-[11px] font-bold hover:border-primary/45 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  switch (target.kind) {
    case "my-challenges":
      return <Link to="/dashboard/challenges" className={className}>{targetLabel(target)}</Link>;
    case "my-prizes": return <Link to="/dashboard/prizes" className={className}>{targetLabel(target)}</Link>;
    case "my-center": return <Link to="/dashboard/center" className={className}>{targetLabel(target)}</Link>;
    case "platform-finance": return <Link to="/dashboard/finance" className={className}>{targetLabel(target)}</Link>;
    case "my-teams":
      return <Link to="/dashboard/teams" className={className}>{targetLabel(target)}</Link>;
    case "my-achievements":
      return <Link to="/dashboard/achievements" className={className}>{targetLabel(target)}</Link>;
    case "my-tournaments":
      return (
        <Link to="/dashboard/tournaments" className={className}>
          {targetLabel(target)}
        </Link>
      );
    case "my-matches":
      return (
        <Link to="/dashboard/matches" className={className}>
          {targetLabel(target)}
        </Link>
      );
    case "tournament-detail":
      return (
        <Link to="/tournaments/$id" params={{ id: target.tournamentSlug }} className={className}>
          {targetLabel(target)}
        </Link>
      );
    case "result-submission":
      return (
        <Link to="/matches/$id/result" params={{ id: target.matchId }} className={className}>
          {targetLabel(target)}
        </Link>
      );
    case "match-dispute":
      return (
        <Link to="/matches/$id/dispute" params={{ id: target.matchId }} className={className}>
          {targetLabel(target)}
        </Link>
      );
    case "player-profile":
      return (
        <Link to="/dashboard/profile" className={className}>
          {targetLabel(target)}
        </Link>
      );
  }
}

function NotificationCard({
  item,
  pending,
  onMarkRead,
}: {
  item: PlayerNotification;
  pending: boolean;
  onMarkRead: (notificationId: string) => void;
}) {
  const presentation = kindPresentation[item.kind];
  const Icon = presentation.icon;
  const unread = item.readAt === null;

  return (
    <li className={`tile relative overflow-hidden p-3 ${unread ? "border-primary/35" : ""}`}>
      {unread ? (
        <span className="absolute inset-y-0 right-0 w-1 bg-primary" aria-hidden="true" />
      ) : null}
      <div className="flex items-start gap-2.5">
        <span
          className={`grid size-8 shrink-0 place-items-center rounded-lg ${presentation.className}`}
          aria-hidden="true"
        >
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-black text-muted-foreground">
                {presentation.label}
              </span>
              {unread ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-1.5 py-0.5 text-[10px] font-black text-primary">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                  جدید
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-muted-foreground">
                  <Check className="size-3" aria-hidden="true" /> خوانده‌شده
                </span>
              )}
            </div>
            <time dateTime={item.occurredAt} className="text-[10px] text-muted-foreground">
              {formatDateTime(item.occurredAt)}
            </time>
          </div>

          <h2 className="mt-1 text-xs font-black leading-5">{item.title}</h2>
          <p className="mt-0.5 line-clamp-2 text-[11px] leading-5 text-muted-foreground">
            {item.body}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {item.target ? <NotificationTargetLink target={item.target} /> : null}
            {unread ? (
              <button
                type="button"
                disabled={pending}
                onClick={() => onMarkRead(item.notificationId)}
                className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold text-muted-foreground hover:bg-elevated hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-55"
              >
                <Check className="size-3" aria-hidden="true" />
                {pending ? "در حال ثبت..." : "خوانده‌ام"}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </li>
  );
}

export function PlayerNotificationsPage({
  data,
  state,
  kind,
  pendingNotificationId,
  markAllPending,
  mutationMessage,
  onStateChange,
  onKindChange,
  onPageChange,
  onResetFilters,
  onMarkRead,
  onMarkAllRead,
}: {
  data: NotificationsPageData;
  state: NotificationStateFilter;
  kind: NotificationKindFilter;
  pendingNotificationId: string | null;
  markAllPending: boolean;
  mutationMessage: { tone: "success" | "error"; text: string } | null;
  onStateChange: (state: NotificationStateFilter) => void;
  onKindChange: (kind: NotificationKindFilter) => void;
  onPageChange: (page: number) => void;
  onResetFilters: () => void;
  onMarkRead: (notificationId: string) => void;
  onMarkAllRead: () => void;
}) {
  const hasFilters = state !== "all" || kind !== "all";

  return (
    <div className="space-y-4">
      <PushNotificationControls />
      <PageHeader
        title="اعلان‌ها"
        action={
          data.summary.unread > 0 ? (
            <button
              type="button"
              disabled={markAllPending || pendingNotificationId !== null}
              onClick={onMarkAllRead}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-[11px] font-bold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-55"
            >
              <CheckCheck className="size-3.5" aria-hidden="true" />
              {markAllPending ? "در حال ثبت..." : "همه را خوانده‌ام"}
            </button>
          ) : null
        }
      />

      {mutationMessage ? (
        <div
          role="status"
          className={`rounded-lg border px-3 py-2 text-[11px] font-bold ${
            mutationMessage.tone === "success"
              ? "border-success/35 bg-success/10 text-success"
              : "border-destructive/35 bg-destructive/10 text-destructive"
          }`}
        >
          {mutationMessage.text}
        </div>
      ) : null}

      <StatStrip
        columns={2}
        items={[
          { label: "همه اعلان‌ها", value: toPersianDigits(data.summary.total), icon: Bell },
          {
            label: "خوانده‌نشده",
            value: toPersianDigits(data.summary.unread),
            icon: CheckCheck,
            tone: "bg-primary/10 text-primary",
          },
        ]}
      />

      <section className="tile p-3" aria-labelledby="notification-filters-title">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="notification-filters-title"
            className="px-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
          >
            فیلتر
          </h2>
          <div className="w-44">
            <CompactSelect
              label="موضوع"
              value={kind}
              onChange={(value) => onKindChange(value as NotificationKindFilter)}
            >
              {kindFilters.map((filter) => (
                <option key={filter.value} value={filter.value}>
                  {filter.label}
                </option>
              ))}
            </CompactSelect>
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5" aria-label="وضعیت خواندن">
          {stateFilters.map((filter) => (
            <FilterChip
              key={filter.value}
              active={state === filter.value}
              onClick={() => onStateChange(filter.value)}
            >
              {filter.label}
            </FilterChip>
          ))}
          {hasFilters ? <GhostButton onClick={onResetFilters}>پاک کردن</GhostButton> : null}
        </div>
      </section>

      <p className="px-1 text-[11px] text-muted-foreground" aria-live="polite">
        {toPersianDigits(data.pagination.totalItems)} اعلان در این فیلتر
      </p>

      {data.items.length === 0 ? (
        hasFilters ? (
          <EmptyState text="اعلانی با این فیلتر پیدا نشد" />
        ) : (
          <EmptyState text="وقتی رویداد مهمی برای مسابقه‌ها، Matchها یا حسابت ثبت شود، اعلان آن اینجا می‌آید" />
        )
      ) : (
        <ul className="grid gap-2">
          {data.items.map((item) => (
            <NotificationCard
              key={item.notificationId}
              item={item}
              pending={pendingNotificationId === item.notificationId}
              onMarkRead={onMarkRead}
            />
          ))}
        </ul>
      )}

      {data.pagination.totalPages > 1 ? (
        <Pager
          onPrev={() => onPageChange(data.pagination.currentPage - 1)}
          onNext={() => onPageChange(data.pagination.currentPage + 1)}
          canPrev={data.pagination.currentPage > 1}
          canNext={data.pagination.currentPage < data.pagination.totalPages}
          status={
            <>
              صفحه {toPersianDigits(data.pagination.currentPage)} از{" "}
              {toPersianDigits(data.pagination.totalPages)}
            </>
          }
        />
      ) : null}
    </div>
  );
}

function SkeletonBar({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-elevated ${className}`} />;
}

export function PlayerNotificationsSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-live="polite">
      <SkeletonBar className="h-24 w-full" />
      <div className="grid grid-cols-2 gap-3">
        <SkeletonBar className="h-24" />
        <SkeletonBar className="h-24" />
      </div>
      <SkeletonBar className="h-40 w-full" />
      <SkeletonBar className="h-36 w-full" />
      <SkeletonBar className="h-36 w-full" />
    </div>
  );
}

export function PlayerNotificationsErrorState() {
  return (
    <div className="grid place-items-center rounded-2xl border border-border bg-card p-10 text-center">
      <AlertTriangle className="h-8 w-8 text-warning" aria-hidden="true" />
      <h2 className="mt-4 text-base font-black">اعلان‌ها بارگذاری نشد</h2>
      <p className="mt-2 max-w-sm text-sm leading-7 text-muted-foreground">
        اطلاعات فعلی در دسترس نیست. دوباره تلاش کن.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        تلاش دوباره
      </button>
    </div>
  );
}

