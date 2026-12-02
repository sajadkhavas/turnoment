import { ArenaHero, ArenaScore } from "@/components/competitive/elite-arena-r103";
import { ChallengeLifecycleAction } from "./challenge-lifecycle-action";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Gamepad2,
  MapPin,
  RotateCcw,
  ShieldAlert,
  Swords,
  Trophy,
} from "lucide-react";
import type {
  MatchAttentionKind,
  MatchLifecycleState,
  MatchOutcome,
  MyMatchItem,
  MyMatchKindFilter,
  MyMatchesPageData,
  MyMatchStateFilter,
} from "@/lib/my-matches-data";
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

const stateFilters: Array<{ value: MyMatchStateFilter; label: string }> = [
  { value: "all", label: "همه" },
  { value: "upcoming", label: "پیش رو" },
  { value: "action-required", label: "نیازمند اقدام" },
  { value: "completed", label: "پایان‌یافته" },
  { value: "disputed", label: "اختلاف" },
];

const kindFilters: Array<{ value: MyMatchKindFilter; label: string }> = [
  { value: "all", label: "همه نوع‌ها" },
  { value: "tournament", label: "تورنومنت" },
  { value: "challenge", label: "چالش" },
];

const lifecyclePresentation: Record<MatchLifecycleState, { label: string; className: string }> = {
  scheduled: { label: "برنامه‌ریزی شده", className: "bg-primary/15 text-primary" },
  ready: { label: "آماده شروع", className: "bg-secondary/15 text-secondary" },
  live: { label: "در حال برگزاری", className: "bg-destructive/15 text-destructive" },
  "awaiting-result": { label: "در انتظار ثبت نتیجه", className: "bg-warning/15 text-warning" },
  "awaiting-confirmation": {
    label: "در انتظار تأیید نتیجه",
    className: "bg-warning/15 text-warning",
  },
  disputed: { label: "در حال بررسی اختلاف", className: "bg-destructive/15 text-destructive" },
  completed: { label: "پایان‌یافته", className: "bg-success/15 text-success" },
  cancelled: { label: "لغوشده", className: "bg-elevated text-muted-foreground" },
};

const attentionPresentation: Record<
  Exclude<MatchAttentionKind, "none">,
  { label: string; description: string }
> = {
  "check-in": {
    label: "Check-in باز است",
    description: "از صفحه تورنومنت پیگیری کن.",
  },
  "submit-result": {
    label: "نتیجه باید ثبت شود",
    description: "نتیجه این بازی هنوز ثبت نشده است.",
  },
  "confirm-result": {
    label: "نتیجه نیاز به تأیید تو دارد",
    description: "یک نتیجه ثبت شده و منتظر تأیید توست.",
  },
  dispute: {
    label: "اختلاف در حال بررسی است",
    description: "نتیجه تا پایان بررسی نهایی نشده است.",
  },
};

const outcomePresentation: Record<MatchOutcome, { label: string; className: string }> = {
  win: { label: "برد", className: "text-success" },
  loss: { label: "باخت", className: "text-destructive" },
  draw: { label: "مساوی", className: "text-muted-foreground" },
  void: { label: "بدون نتیجه", className: "text-muted-foreground" },
};

function formatDateTime(value: string, timezone: string): string {
  try {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: timezone,
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function MatchCard({ item, gamerTag }: { item: MyMatchItem; gamerTag: string }) {
  const lifecycle = lifecyclePresentation[item.lifecycleState];
  const attention = item.attention === "none" ? null : attentionPresentation[item.attention];
  const result = item.result ? outcomePresentation[item.result.outcome] : null;

  return (
    <li data-tm103-card="matches" className="tile p-3.5">
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-muted-foreground">
            <span>{item.competition.kind === "tournament" ? "تورنومنت" : "چالش"}</span>
            <span aria-hidden="true">•</span>
            <span>{item.game.name}</span>
            {item.competition.roundLabel && (
              <>
                <span aria-hidden="true">•</span>
                <span>{item.competition.roundLabel}</span>
              </>
            )}
          </div>
          {item.competition.kind === "tournament" ? (
            <Link
              to="/tournaments/$id"
              params={{ id: item.competition.tournamentSlug }}
              className="mt-1 inline-block max-w-full truncate text-xs font-black hover:text-primary hover:underline"
            >
              {item.competition.title}
            </Link>
          ) : (
            <h2 className="mt-1 truncate text-xs font-black">{item.competition.title}</h2>
          )}
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black ${lifecycle.className}`}
        >
          {lifecycle.label}
        </span>
      </div>

      <div data-tm103-match-score-layout="true" className="mt-3">
<ArenaScore
    player={gamerTag}
    opponent={item.opponent.displayTag}
    playerScore={item.result?.playerScore ?? null}
    opponentScore={item.result?.opponentScore ?? null}
    outcome={item.result?.outcome}
  />
</div>

      {item.result && result ? (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-elevated/60 px-3 py-2">
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-black ${result.className}`}
          >
            <Trophy className="size-3.5" aria-hidden="true" />
            {result.label}
          </span>
          <span className="flex items-center gap-2">
            
  

            {item.result.ratingDelta !== null && (
              <span
                className={`font-mono-num text-[11px] font-black ${
                  item.result.ratingDelta > 0
                    ? "text-success"
                    : item.result.ratingDelta < 0
                      ? "text-destructive"
                      : "text-muted-foreground"
                }`}
                dir="ltr"
              >
                {item.result.ratingDelta > 0 ? "+" : ""}
                {toPersianDigits(item.result.ratingDelta)}
              </span>
            )}
          </span>
        </div>
      ) : null}

      <ul className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] text-muted-foreground">
        <li className="inline-flex items-center gap-1">
          <CalendarClock className="size-3 shrink-0" aria-hidden="true" />{" "}
          {formatDateTime(item.startsAt, item.timezone)}
        </li>
        <li className="inline-flex items-center gap-1">
          <Gamepad2 className="size-3 shrink-0" aria-hidden="true" />{" "}
          <span dir="ltr">{item.formatLabel}</span>
        </li>
        <li className="inline-flex min-w-0 items-center gap-1">
          <MapPin className="size-3 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {item.venue ? `${item.venue.name}، ${item.venue.city}` : "بدون محل برگزاری"}
          </span>
        </li>
      </ul>

      {item.canControlLifecycle && item.revision && item.competition.kind === "challenge" &&
          (item.lifecycleState === "ready" || item.lifecycleState === "live") ? (
          <ChallengeLifecycleAction key={item.matchId + ":" + item.revision} item={item} />
        ) : null}
        {attention ? (
        <div
          className="mt-2.5 rounded-lg border border-warning/35 bg-warning/8 p-2.5"
          role="status"
        >
          <div className="flex items-center gap-2">
            <CircleAlert className="size-3.5 shrink-0 text-warning" aria-hidden="true" />
            <p className="min-w-0 flex-1 text-[11px] font-black text-warning">{attention.label}</p>
          </div>
          {item.attention === "check-in" && item.competition.kind === "tournament" ? (
            <Link
              to="/tournaments/$id"
              params={{ id: item.competition.tournamentSlug }}
              className="mt-2 inline-flex h-8 items-center rounded-lg bg-primary px-3 text-[11px] font-bold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              صفحه تورنومنت
            </Link>
          ) : null}
          {item.attention === "submit-result" || item.attention === "confirm-result" ? (
            <Link
              to="/matches/$id/result"
              params={{ id: item.matchId }}
              className="mt-2 inline-flex h-8 items-center rounded-lg bg-primary px-3 text-[11px] font-bold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {item.attention === "confirm-result" ? "بررسی و تأیید نتیجه" : "ثبت نتیجه"}
            </Link>
          ) : null}
          {item.attention === "dispute" ? (
            <Link
              to="/matches/$id/dispute"
              params={{ id: item.matchId }}
              className="mt-2 inline-flex h-8 items-center rounded-lg bg-primary px-3 text-[11px] font-bold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              پرونده اعتراض
            </Link>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

export function MyMatchesPage({
  data,
  state,
  kind,
  gameId,
  onStateChange,
  onKindChange,
  onGameChange,
  onPageChange,
  onResetFilters,
}: {
  data: MyMatchesPageData;
  state: MyMatchStateFilter;
  kind: MyMatchKindFilter;
  gameId?: string;
  onStateChange: (state: MyMatchStateFilter) => void;
  onKindChange: (kind: MyMatchKindFilter) => void;
  onGameChange: (gameId?: string) => void;
  onPageChange: (page: number) => void;
  onResetFilters: () => void;
}) {
  const hasFilters = state !== "all" || kind !== "all" || Boolean(gameId);

  return (
    <div className="space-y-4">
      <ArenaHero kind="matches">
<PageHeader title="بازی‌های من" />
</ArenaHero>

      <div data-tm103-statstrip="true">
<StatStrip
        columns={5}
        items={[
          { label: "همه", value: toPersianDigits(data.summary.total), icon: Swords },
          { label: "پیش رو", value: toPersianDigits(data.summary.upcoming), icon: Clock3 },
          {
            label: "نیازمند اقدام",
            value: toPersianDigits(data.summary.actionRequired),
            icon: CircleAlert,
            tone: "bg-warning/10 text-warning",
          },
          {
            label: "پایان‌یافته",
            value: toPersianDigits(data.summary.completed),
            icon: CheckCircle2,
            tone: "bg-success/10 text-success",
          },
          {
            label: "اختلاف فعال",
            value: toPersianDigits(data.summary.disputed),
            icon: ShieldAlert,
            tone: "bg-destructive/10 text-destructive",
          },
        ]}
      />
</div>

      <section className="tile p-3" aria-labelledby="my-matches-filters">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="my-matches-filters"
            className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
          >
            فیلتر
          </h2>
          <div className="flex min-w-0 flex-wrap items-end gap-2">
            <div className="w-36 max-w-full">
              <CompactSelect
                label="نوع"
                value={kind}
                onChange={(value) => onKindChange(value as MyMatchKindFilter)}
              >
                {kindFilters.map((filter) => (
                  <option key={filter.value} value={filter.value}>
                    {filter.label}
                  </option>
                ))}
              </CompactSelect>
            </div>
            <div className="w-36 max-w-full">
              <CompactSelect
                label="بازی"
                value={gameId ?? ""}
                onChange={(value) => onGameChange(value || undefined)}
              >
                <option value="">همه بازی‌ها</option>
                {data.games.map((game) => (
                  <option key={game.gameId} value={game.gameId}>
                    {game.name}
                  </option>
                ))}
              </CompactSelect>
            </div>
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5" aria-label="فیلتر وضعیت">
          {stateFilters.map((filter) => (
            <FilterChip
              key={filter.value}
              active={state === filter.value}
              onClick={() => onStateChange(filter.value)}
            >
              {filter.label}
            </FilterChip>
          ))}
          {hasFilters ? (
            <GhostButton onClick={onResetFilters}>
              <RotateCcw className="size-3" aria-hidden="true" /> پاک کردن
            </GhostButton>
          ) : null}
        </div>
      </section>

      <p className="px-1 text-[11px] text-muted-foreground" aria-live="polite">
        {toPersianDigits(data.pagination.totalItems)} مورد در این فیلتر
      </p>

      {data.items.length === 0 ? (
        hasFilters ? (
          <EmptyState text="بازی‌ای با این فیلتر پیدا نشد" />
        ) : (
          <EmptyState
            text="بعد از قرار گرفتن در یک بازی رسمی، برنامه و نتیجه آن اینجا می‌آید"
            ctaLabel="پیدا کردن تورنومنت"
            ctaTo="/tournaments"
          />
        )
      ) : (
        <ul className="grid gap-2.5 xl:grid-cols-2" aria-label="فهرست بازی‌ها">
          {data.items.map((item) => (
            <MatchCard key={item.matchId} item={item} gamerTag={data.player.gamerTag} />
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

export function MyMatchesSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-live="polite">
      <SkeletonBar className="h-24 w-full" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <SkeletonBar key={index} className="h-24" />
        ))}
      </div>
      <SkeletonBar className="h-40 w-full" />
      <div className="grid gap-4 xl:grid-cols-2">
        <SkeletonBar className="h-80" />
        <SkeletonBar className="h-80" />
      </div>
    </div>
  );
}

export function MyMatchesErrorState() {
  return (
    <div className="grid place-items-center rounded-2xl border border-border bg-card p-10 text-center">
      <AlertTriangle className="h-8 w-8 text-warning" aria-hidden="true" />
      <h2 className="mt-4 text-base font-black">اطلاعات Matchها بارگذاری نشد</h2>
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

