import { ArenaHero, ArenaPlacement } from "@/components/competitive/elite-arena-r103";
import { TournamentCheckInAction } from "./tournament-check-in-action";
import { Link } from "@tanstack/react-router";
import {
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  MapPin,
  Swords,
  Trophy,
  Users,
} from "lucide-react";
import type {
  MyTournamentItem,
  MyTournamentStateFilter,
  MyTournamentsPageData,
  TournamentCheckInState,
  TournamentLifecycleState,
  TournamentNextActionKind,
  TournamentRegistrationState,
} from "@/lib/my-tournaments-data";
import { formatNumber } from "@/lib/format";
import {
  CompactSelect,
  EmptyState,
  FilterChip,
  PageHeader,
  Pager,
  StatStrip,
} from "./dashboard-states";

const stateFilters: { value: MyTournamentStateFilter; label: string }[] = [
  { value: "all", label: "همه" },
  { value: "upcoming", label: "پیش رو" },
  { value: "live", label: "در حال برگزاری" },
  { value: "completed", label: "پایان‌یافته" },
];

const lifecycleLabels: Record<TournamentLifecycleState, string> = {
  upcoming: "پیش رو",
  live: "در حال برگزاری",
  completed: "پایان‌یافته",
  cancelled: "لغوشده",
};

const lifecycleClasses: Record<TournamentLifecycleState, string> = {
  upcoming: "border-primary/30 bg-primary/10 text-primary",
  live: "border-success/35 bg-success/10 text-success",
  completed: "border-border bg-elevated text-muted-foreground",
  cancelled: "border-destructive/30 bg-destructive/10 text-destructive",
};

const registrationLabels: Record<TournamentRegistrationState, string> = {
  pending: "در انتظار تأیید ثبت‌نام",
  confirmed: "ثبت‌نام تأیید شده",
  waitlisted: "فهرست انتظار",
  rejected: "ثبت‌نام رد شده",
  cancelled: "ثبت‌نام لغو شده",
};

const checkInLabels: Record<TournamentCheckInState, string> = {
  "not-required": "نیازی به Check-in نیست",
  "not-open": "Check-in هنوز باز نشده",
  open: "Check-in باز است",
  completed: "Check-in انجام شده",
  missed: "مهلت Check-in گذشته",
};

const actionLabels: Record<TournamentNextActionKind, string> = {
  view: "مشاهده مسابقه",
  "check-in": "انجام Check-in",
  "view-bracket": "مشاهده براکت",
  "view-results": "مشاهده نتایج",
};

function formatStart(item: MyTournamentItem): string {
  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };

  try {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      ...options,
      timeZone: item.timezone,
    }).format(new Date(item.startsAt));
  } catch {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", options).format(new Date(item.startsAt));
  }
}

function ParticipationLabel({ item }: { item: MyTournamentItem }) {
  if (item.participation.kind === "individual") {
    return <span>شرکت انفرادی</span>;
  }

  return (
    <span>
      تیم <b dir="ltr">{item.participation.teamName}</b> ·{" "}
      {item.participation.role === "center_manager"
        ? "مدیر مرکز"
        : item.participation.role === "captain"
          ? "کاپیتان"
          : "عضو تیم"}
    </span>
  );
}

function TournamentCard({ item }: { item: MyTournamentItem }) {
  const checkInIsCritical = item.checkInState === "open" || item.checkInState === "missed";

  return (
    <li data-tm103-card="tournaments" className="tile p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${lifecycleClasses[item.lifecycleState]}`}
            >
              {lifecycleLabels[item.lifecycleState]}
            </span>
            <span className="rounded-full border border-border bg-elevated px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
              {registrationLabels[item.registrationState]}
            </span>
          </div>
          <h2 className="mt-1.5 truncate text-sm font-black sm:text-base">{item.title}</h2>
          <p className="mt-0.5 truncate text-[11px] font-bold text-secondary" dir="auto">
            {item.game.name}
          </p>
        </div>

        {item.nextAction === "check-in" ? <TournamentCheckInAction tournamentId={item.tournamentId} /> : (
        <Link
          to="/tournaments/$id"
          params={{ id: item.tournamentSlug }}
          className={`inline-flex h-8 shrink-0 items-center justify-center rounded-lg px-3 text-[11px] font-black transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
            item.nextAction === "view-bracket"
                ? "bg-success text-background hover:bg-success/90"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
          }`}
        >
          {actionLabels[item.nextAction]}
        </Link>
        )}
      </div>

      <ul className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
        <li className="inline-flex items-center gap-1">
          <CalendarDays className="size-3 shrink-0" aria-hidden="true" /> {formatStart(item)}
        </li>
        <li className="inline-flex min-w-0 items-center gap-1">
          <MapPin className="size-3 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {item.venue.name} · {item.venue.city}
          </span>
        </li>
        <li className="inline-flex items-center gap-1">
          <Swords className="size-3 shrink-0" aria-hidden="true" />{" "}
          <span dir="ltr">{item.formatLabel}</span>
        </li>
        <li className="inline-flex items-center gap-1">
          <Users className="size-3 shrink-0" aria-hidden="true" />{" "}
          <ParticipationLabel item={item} />
        </li>
      </ul>

      {(item.checkInState !== "not-required" || item.result) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
          {item.checkInState !== "not-required" && (
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-bold ${
                checkInIsCritical
                  ? item.checkInState === "open"
                    ? "border-warning/40 bg-warning/10 text-warning"
                    : "border-destructive/40 bg-destructive/10 text-destructive"
                  : "border-border bg-elevated text-muted-foreground"
              }`}
            >
              {item.checkInState === "completed" ? (
                <CheckCircle2 className="size-3" aria-hidden="true" />
              ) : checkInIsCritical ? (
                <CircleAlert className="size-3" aria-hidden="true" />
              ) : null}
              {checkInLabels[item.checkInState]}
            </span>
          )}

          {item.result && (
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-elevated px-2 py-0.5 font-bold text-muted-foreground">
              <Trophy className="size-3 text-warning" aria-hidden="true" />
              {item.result.placement !== null
                ? `رتبه ${formatNumber(item.result.placement)} · `
                : ""}
              {formatNumber(item.result.wins)} برد از {formatNumber(item.result.matchesPlayed)}
            </span>
          )}
        </div>
      )}
    

  {item.result && (
    <ArenaPlacement
      placement={item.result.placement}
      wins={item.result.wins}
      played={item.result.matchesPlayed}
    />
  )}

</li>
  );
}

export function MyTournamentsSkeleton() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-live="polite"
      aria-label="در حال بارگذاری مسابقات من"
    >
      <div className="h-28 animate-pulse rounded-2xl bg-elevated" />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-2xl bg-elevated" />
        ))}
      </div>
      <div className="h-20 animate-pulse rounded-2xl bg-elevated" />
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="h-64 animate-pulse rounded-2xl bg-elevated" />
      ))}
    </div>
  );
}

export function MyTournamentsErrorState() {
  return (
    <section
      className="grid place-items-center rounded-2xl border border-border bg-card p-8 text-center sm:p-10"
      role="alert"
    >
      <CircleAlert className="h-9 w-9 text-warning" aria-hidden="true" />
      <h1 className="mt-4 text-xl font-black">مسابقاتت نمایش داده نشد</h1>
      <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
        بارگذاری اطلاعات این صفحه کامل نشد. چند لحظه بعد دوباره تلاش کن.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-primary px-5 text-sm font-black text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        تلاش دوباره
      </button>
    </section>
  );
}

export function MyTournamentsPage({
  data,
  state,
  gameId,
  onStateChange,
  onGameChange,
  onPageChange,
  onResetFilters,
}: {
  data: MyTournamentsPageData;
  state: MyTournamentStateFilter;
  gameId?: string;
  onStateChange: (state: MyTournamentStateFilter) => void;
  onGameChange: (gameId?: string) => void;
  onPageChange: (page: number) => void;
  onResetFilters: () => void;
}) {
  const filtered = state !== "all" || Boolean(gameId);
  const hasAnyTournament = data.summary.total > 0;

  return (
    <div className="space-y-4">
      <ArenaHero kind="my-tournaments">
<PageHeader title="مسابقات من" />
</ArenaHero>

      <div data-tm103-statstrip="true">
<StatStrip
        items={[
          { label: "همه مسابقات", value: formatNumber(data.summary.total), icon: Trophy },
          {
            label: "پیش رو",
            value: formatNumber(data.summary.upcoming),
            icon: CalendarDays,
            tone: "bg-primary/10 text-primary",
          },
          {
            label: "در حال برگزاری",
            value: formatNumber(data.summary.live),
            icon: Swords,
            tone: "bg-success/10 text-success",
          },
          {
            label: "پایان‌یافته",
            value: formatNumber(data.summary.completed),
            icon: CheckCircle2,
            tone: "bg-elevated text-muted-foreground",
          },
        ]}
      />
</div>

      <section className="tile p-3" aria-labelledby="my-tournaments-filters-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="my-tournaments-filters-heading"
            className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
          >
            فیلتر
          </h2>
          <div className="w-40">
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
        <div className="mt-2.5 flex flex-wrap gap-1.5" aria-label="فیلتر بر اساس وضعیت">
          {stateFilters.map((filter) => (
            <FilterChip
              key={filter.value}
              active={state === filter.value}
              onClick={() => onStateChange(filter.value)}
            >
              {filter.label}
            </FilterChip>
          ))}
        </div>
      </section>

      <p className="px-1 text-[11px] text-muted-foreground" role="status" aria-live="polite">
        {formatNumber(data.pagination.totalItems)} مسابقه در این فیلتر
        {filtered && (
          <button
            type="button"
            onClick={onResetFilters}
            className="ms-2 font-bold text-primary hover:underline"
          >
            پاک کردن فیلترها
          </button>
        )}
      </p>

      {data.items.length > 0 ? (
        <ul className="space-y-2.5" aria-label="فهرست مسابقات من">
          {data.items.map((item) => (
            <TournamentCard key={item.tournamentId} item={item} />
          ))}
        </ul>
      ) : hasAnyTournament ? (
        <EmptyState text="با این فیلتر مسابقه‌ای نداری" />
      ) : (
        <EmptyState
          text="هنوز در مسابقه‌ای ثبت‌نام نکرده‌ای"
          ctaLabel="پیدا کردن مسابقه"
          ctaTo="/tournaments"
        />
      )}

      {data.pagination.totalPages > 1 && (
        <Pager
          onPrev={() => onPageChange(data.pagination.currentPage - 1)}
          onNext={() => onPageChange(data.pagination.currentPage + 1)}
          canPrev={data.pagination.currentPage > 1}
          canNext={data.pagination.currentPage < data.pagination.totalPages}
          status={
            <>
              صفحه {formatNumber(data.pagination.currentPage)} از{" "}
              {formatNumber(data.pagination.totalPages)}
            </>
          }
        />
      )}
    </div>
  );
}

