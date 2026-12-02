import { PlayerHonors } from "./player-honors";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock3,
  LockKeyhole,
  RotateCcw,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import type {
  AchievementSortMode,
  AchievementStatusFilter,
  PlayerAchievementItem,
  PlayerAchievementsPageData,
} from "@/lib/player-achievements-contract";
import {
  CompactSelect,
  EmptyState,
  FilterChip,
  GhostButton,
  PageHeader,
  Pager,
  StatStrip,
} from "./dashboard-states";

const statusLabels: Record<AchievementStatusFilter, string> = {
  all: "همه وضعیت‌ها",
  locked: "قفل‌شده",
  "in-progress": "در حال پیشرفت",
  unlocked: "بازشده",
};

const sortLabels: Record<AchievementSortMode, string> = {
  default: "ترتیب پیشنهادی",
  recent: "تازه‌ترین بازشدن",
  progress: "بیشترین پیشرفت",
};

const itemStatusMeta: Record<
  PlayerAchievementItem["status"],
  { label: string; icon: LucideIcon; className: string }
> = {
  unlocked: {
    label: "بازشده",
    icon: CheckCircle2,
    className: "border-success/30 bg-success/10 text-success",
  },
  "in-progress": {
    label: "در حال پیشرفت",
    icon: Clock3,
    className: "border-primary/30 bg-primary/10 text-primary",
  },
  locked: {
    label: "قفل‌شده",
    icon: LockKeyhole,
    className: "border-border bg-elevated text-muted-foreground",
  },
};

function formatUnlockedAt(value: string, timezone: string) {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: timezone,
    }).format(new Date(value));
  } catch {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  }
}

function AchievementCard({ item, timezone }: { item: PlayerAchievementItem; timezone: string }) {
  const status = itemStatusMeta[item.status];
  const StatusIcon = status.icon;

  return (
    <article className="tile p-3.5">
      <div className="flex items-start gap-2.5">
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-xl border ${
            item.status === "unlocked"
              ? "border-success/20 bg-success/10 text-success"
              : item.status === "in-progress"
                ? "border-primary/20 bg-primary/10 text-primary"
                : "border-border bg-elevated text-muted-foreground"
          }`}
          aria-hidden="true"
        >
          {item.status === "unlocked" ? (
            <Trophy className="size-4" />
          ) : item.status === "in-progress" ? (
            <Target className="size-4" />
          ) : (
            <LockKeyhole className="size-4" />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <h2 className="max-w-full truncate text-sm font-black">{item.title}</h2>
              <span className="rounded-full border border-border bg-elevated px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                {item.category.name}
              </span>
            </div>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-black ${status.className}`}
            >
              <StatusIcon className="size-3" aria-hidden="true" />
              {status.label}
            </span>
          </div>

          <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-muted-foreground">
            {item.description}
          </p>

          {item.progress ? (
            <div className="mt-2.5">
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                <span className="text-muted-foreground">
                  {item.progress.current.toLocaleString("fa-IR")} /{" "}
                  {item.progress.target.toLocaleString("fa-IR")}
                </span>
                <span className="font-mono-num text-foreground">
                  {item.progress.percent.toLocaleString("fa-IR")}٪
                </span>
              </div>
              <div
                className="mt-1 h-1.5 overflow-hidden rounded-full bg-border/70"
                role="progressbar"
                aria-label={`پیشرفت ${item.title}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={item.progress.percent}
              >
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${item.progress.percent}%` }}
                />
              </div>
            </div>
          ) : null}

          <p className="mt-2 flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground">
            {item.status === "unlocked" && item.unlockedAt ? (
              <>
                <CheckCircle2 className="size-3 shrink-0 text-success" aria-hidden="true" />
                بازشده در {formatUnlockedAt(item.unlockedAt, timezone)}
              </>
            ) : item.status === "in-progress" ? (
              <>
                <Clock3 className="size-3 shrink-0 text-primary" aria-hidden="true" />
                پیشرفت ادامه دارد
              </>
            ) : (
              <>
                <LockKeyhole className="size-3 shrink-0" aria-hidden="true" />
                هنوز باز نشده است
              </>
            )}
          </p>
        </div>
      </div>
    </article>
  );
}

export function PlayerAchievementsPage({
  data,
  status,
  categoryId,
  sort,
  onStatusChange,
  onCategoryChange,
  onSortChange,
  onPageChange,
  onResetFilters,
}: {
  data: PlayerAchievementsPageData;
  status: AchievementStatusFilter;
  categoryId?: string;
  sort: AchievementSortMode;
  onStatusChange: (status: AchievementStatusFilter) => void;
  onCategoryChange: (categoryId?: string) => void;
  onSortChange: (sort: AchievementSortMode) => void;
  onPageChange: (page: number) => void;
  onResetFilters: () => void;
}) {
  const hasFilters = status !== "all" || Boolean(categoryId);
  const isAllEmpty = data.summary.total === 0;
  const isFilteredEmpty = !isAllEmpty && data.items.length === 0;

  return (
    <div className="space-y-4">
      <PageHeader title="دستاوردهای من" />
      <PlayerHonors
        key={data.player.playerId}
        playerId={data.player.playerId}
      />

      <StatStrip
        columns={4}
        items={[
          { label: "کل دستاوردها", value: data.summary.total.toLocaleString("fa-IR"), icon: Award },
          {
            label: "بازشده",
            value: data.summary.unlocked.toLocaleString("fa-IR"),
            icon: Trophy,
            tone: "bg-success/10 text-success",
          },
          {
            label: "در حال پیشرفت",
            value: data.summary.inProgress.toLocaleString("fa-IR"),
            icon: Target,
            tone: "bg-primary/10 text-primary",
          },
          {
            label: "قفل‌شده",
            value: data.summary.locked.toLocaleString("fa-IR"),
            icon: LockKeyhole,
            tone: "bg-elevated text-muted-foreground",
          },
        ]}
      />

      <section className="tile p-3" aria-labelledby="achievement-filters-title">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="achievement-filters-title"
            className="px-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
          >
            فیلتر و مرتب‌سازی
          </h2>
          <div className="flex items-end gap-2">
            <div className="w-36">
              <CompactSelect
                label="دسته"
                value={categoryId ?? ""}
                onChange={(value) => onCategoryChange(value || undefined)}
              >
                <option value="">همه دسته‌ها</option>
                {data.categories.map((category) => (
                  <option key={category.categoryId} value={category.categoryId}>
                    {category.name}
                  </option>
                ))}
              </CompactSelect>
            </div>
            <div className="w-36">
              <CompactSelect
                label="ترتیب"
                value={sort}
                onChange={(value) => onSortChange(value as AchievementSortMode)}
              >
                {Object.entries(sortLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </CompactSelect>
            </div>
          </div>
        </div>
        <div
          className="mt-2.5 flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="وضعیت دستاورد"
        >
          {Object.entries(statusLabels).map(([value, label]) => {
            const typedValue = value as AchievementStatusFilter;
            return (
              <FilterChip
                key={value}
                active={status === typedValue}
                onClick={() => onStatusChange(typedValue)}
              >
                {label}
              </FilterChip>
            );
          })}
          {hasFilters ? (
            <GhostButton onClick={onResetFilters}>
              <RotateCcw className="size-3" aria-hidden="true" /> پاک کردن
            </GhostButton>
          ) : null}
        </div>
      </section>

      <p className="px-1 text-[11px] text-muted-foreground" aria-live="polite">
        {data.pagination.totalItems.toLocaleString("fa-IR")} دستاورد مطابق این نمایش
      </p>

      {isAllEmpty ? (
        <EmptyState text="وقتی دستاوردی برای مسیر حساب تو ثبت شود، وضعیت آن اینجا می‌آید" />
      ) : isFilteredEmpty ? (
        <EmptyState text="دستاوردی با این فیلتر پیدا نشد" />
      ) : (
        <section className="grid gap-2.5 xl:grid-cols-2" aria-label="فهرست دستاوردها">
          {data.items.map((item) => (
            <AchievementCard key={item.achievementId} item={item} timezone={data.timezone} />
          ))}
        </section>
      )}

      {data.pagination.totalPages > 1 ? (
        <Pager
          onPrev={() => onPageChange(data.pagination.currentPage - 1)}
          onNext={() => onPageChange(data.pagination.currentPage + 1)}
          canPrev={data.pagination.currentPage > 1}
          canNext={data.pagination.currentPage < data.pagination.totalPages}
          status={
            <>
              صفحه {data.pagination.currentPage.toLocaleString("fa-IR")} از{" "}
              {data.pagination.totalPages.toLocaleString("fa-IR")}
            </>
          }
        />
      ) : null}
    </div>
  );
}

function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-elevated ${className}`} />;
}

export function PlayerAchievementsSkeleton() {
  return (
    <div
      className="space-y-5"
      aria-busy="true"
      aria-live="polite"
      aria-label="در حال بارگذاری دستاوردها"
    >
      <SkeletonBlock className="h-36" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SkeletonBlock className="h-32" />
        <SkeletonBlock className="h-32" />
        <SkeletonBlock className="h-32" />
        <SkeletonBlock className="h-32" />
      </div>
      <SkeletonBlock className="h-36" />
      <SkeletonBlock className="h-64" />
      <SkeletonBlock className="h-64" />
    </div>
  );
}

export function PlayerAchievementsErrorState() {
  return (
    <div
      className="grid place-items-center rounded-2xl border border-border bg-card p-8 text-center sm:p-10"
      role="alert"
    >
      <AlertTriangle className="h-8 w-8 text-warning" aria-hidden="true" />
      <h1 className="mt-4 text-base font-black">دستاوردها بارگذاری نشد</h1>
      <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
        دریافت آخرین وضعیت دستاوردها انجام نشد. دوباره تلاش کن.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        تلاش دوباره
      </button>
    </div>
  );
}

