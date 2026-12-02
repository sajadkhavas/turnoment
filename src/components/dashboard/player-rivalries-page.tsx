import { ArenaHero, ArenaScore, ArenaHeadToHead } from "@/components/competitive/elite-arena-r103";
import {
  AlertTriangle,
  Flame,
  Scale,
  Swords,
  RotateCcw,
  TrendingUp,
  UserRound,
  Users,
} from "lucide-react";
import type {
  PlayerRivalriesPageData,
  PlayerRivalryItem,
  RivalryOpponentKindFilter,
  RivalrySortMode,
} from "@/lib/player-rivalries-contract";
import {
  CompactSelect,
  EmptyState,
  FilterChip,
  GhostButton,
  PageHeader,
  Pager,
  StatStrip,
} from "./dashboard-states";

const kindLabels: Record<RivalryOpponentKindFilter, string> = {
  all: "همه رقیب‌ها",
  player: "بازیکن‌ها",
  team: "تیم‌ها",
};

const sortLabels: Record<RivalrySortMode, string> = {
  recent: "آخرین برخورد",
  "most-played": "بیشترین برخورد",
};

const edgeLabels: Record<
  PlayerRivalryItem["headToHead"]["edge"],
  { text: string; className: string }
> = {
  "player-leading": {
    text: "برتری با تو",
    className: "border-success/30 bg-success/10 text-success",
  },
  tied: {
    text: "رقابت برابر",
    className: "border-warning/30 bg-warning/10 text-warning",
  },
  "opponent-leading": {
    text: "برتری با رقیب",
    className: "border-destructive/30 bg-destructive/10 text-destructive",
  },
};

const outcomeLabels: Record<PlayerRivalryItem["lastEncounter"]["outcome"], string> = {
  win: "برد تو",
  loss: "برد رقیب",
  draw: "مساوی",
};

function formatEncounterDate(value: string, timezone: string) {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: timezone,
    }).format(new Date(value));
  } catch {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  }
}

function RivalryCard({ item }: { item: PlayerRivalryItem }) {
  const OpponentIcon = item.opponent.kind === "team" ? Users : UserRound;
  const edge = edgeLabels[item.headToHead.edge];
  const encounter = item.lastEncounter;

  return (
    <article data-tm103-card="rivalry" className="tile p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"
            aria-hidden="true"
          >
            <OpponentIcon className="size-4" />
          </span>
          <div className="min-w-0">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <h2 className="max-w-full truncate text-sm font-black sm:text-base">
                {item.opponent.displayTag}
              </h2>
              <span className="rounded-full border border-border bg-elevated px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                {item.opponent.kind === "team" ? "تیم" : "بازیکن"}
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${edge.className}`}
              >
                {edge.text}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px] font-bold text-muted-foreground">
              {item.game.name} · {item.headToHead.totalFinalized.toLocaleString("fa-IR")} برخورد
            </p>
          </div>
        </div>

        <div
          className="flex shrink-0 items-center gap-1"
          aria-label={`آمار رودررو با ${item.opponent.displayTag}`}
        >
          <div className="rounded-lg border border-border bg-elevated px-2 py-1 text-center">
            <p className="text-[9px] font-bold text-muted-foreground">برد تو</p>
            <p className="font-mono-num text-sm font-black leading-tight text-success">
              {item.headToHead.playerWins.toLocaleString("fa-IR")}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-elevated px-2 py-1 text-center">
            <p className="text-[9px] font-bold text-muted-foreground">مساوی</p>
            <p className="font-mono-num text-sm font-black leading-tight text-warning">
              {item.headToHead.draws.toLocaleString("fa-IR")}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-elevated px-2 py-1 text-center">
            <p className="text-[9px] font-bold text-muted-foreground">رقیب</p>
            <p className="font-mono-num text-sm font-black leading-tight text-destructive">
              {item.headToHead.opponentWins.toLocaleString("fa-IR")}
            </p>
          </div>
        </div>
      </div>

      <div data-tm103-rivalry-score-layout="true" className="mt-3">
<ArenaScore
    player="شما"
    opponent={item.opponent.displayTag}
    playerScore={item.lastEncounter.playerScore}
    opponentScore={item.lastEncounter.opponentScore}
    outcome={item.lastEncounter.outcome}
  />
</div>
<div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-elevated/60 px-3 py-2">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold">{encounter.competition.title}</p>
          <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
            {formatEncounterDate(encounter.finalizedAt, encounter.timezone)} ·{" "}
            {encounter.competition.kind === "tournament" ? "تورنومنت" : "چالش"} ·{" "}
            {outcomeLabels[encounter.outcome]}
          </p>
        </div>
        
  

      </div>
    

  <ArenaHeadToHead
    wins={item.headToHead.playerWins}
    losses={item.headToHead.opponentWins}
    draws={item.headToHead.draws}
  />

</article>
  );
}

export function PlayerRivalriesPage({
  data,
  kind,
  gameId,
  sort,
  onKindChange,
  onGameChange,
  onSortChange,
  onPageChange,
  onResetFilters,
}: {
  data: PlayerRivalriesPageData;
  kind: RivalryOpponentKindFilter;
  gameId?: string;
  sort: RivalrySortMode;
  onKindChange: (kind: RivalryOpponentKindFilter) => void;
  onGameChange: (gameId?: string) => void;
  onSortChange: (sort: RivalrySortMode) => void;
  onPageChange: (page: number) => void;
  onResetFilters: () => void;
}) {
  const hasFilters = kind !== "all" || Boolean(gameId);
  const isAllEmpty = data.summary.totalRivalries === 0;
  const isFilteredEmpty = !isAllEmpty && data.items.length === 0;

  return (
    <div className="space-y-4">
      <ArenaHero kind="rivalry">
<PageHeader title="رقابت‌های من" />
</ArenaHero>

      <div data-tm103-statstrip="true">
<StatStrip
        columns={4}
        items={[
          {
            label: "رقیب‌های ثبت‌شده",
            value: data.summary.totalRivalries.toLocaleString("fa-IR"),
            icon: Flame,
          },
          {
            label: "برخورد نهایی",
            value: data.summary.totalFinalizedMatches.toLocaleString("fa-IR"),
            icon: Swords,
          },
          {
            label: "برتری با تو",
            value: data.summary.playerLeading.toLocaleString("fa-IR"),
            icon: TrendingUp,
            tone: "bg-success/10 text-success",
          },
          {
            label: "رقابت برابر",
            value: data.summary.tied.toLocaleString("fa-IR"),
            icon: Scale,
            tone: "bg-warning/10 text-warning",
          },
        ]}
      />
</div>

      <section className="tile p-3" aria-labelledby="rivalry-filters-title">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="rivalry-filters-title"
            className="px-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
          >
            فیلتر و مرتب‌سازی
          </h2>
          <div className="flex min-w-0 flex-wrap items-end gap-2">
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
            <div className="w-36 max-w-full">
              <CompactSelect
                label="ترتیب"
                value={sort}
                onChange={(value) => onSortChange(value as RivalrySortMode)}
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
          aria-label="نوع رقیب"
        >
          {Object.entries(kindLabels).map(([value, label]) => {
            const typedValue = value as RivalryOpponentKindFilter;
            return (
              <FilterChip
                key={value}
                active={kind === typedValue}
                onClick={() => onKindChange(typedValue)}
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
        {data.pagination.totalItems.toLocaleString("fa-IR")} رقابت مطابق این نمایش
      </p>

      {isAllEmpty ? (
        <EmptyState text="وقتی حداقل یک برخورد معتبر با یک رقیب داشته باشی، سابقه رودررو اینجا می‌آید" />
      ) : isFilteredEmpty ? (
        <EmptyState text="رقابتی با این فیلترها پیدا نشد" />
      ) : (
        <section className="grid gap-2.5 2xl:grid-cols-2" aria-label="فهرست رقابت‌های بازیکن">
          {data.items.map((item) => (
            <RivalryCard key={item.rivalryId} item={item} />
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

export function PlayerRivalriesSkeleton() {
  return (
    <div
      className="space-y-5"
      aria-busy="true"
      aria-live="polite"
      aria-label="در حال بارگذاری رقابت‌ها"
    >
      <SkeletonBlock className="h-36" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SkeletonBlock className="h-32" />
        <SkeletonBlock className="h-32" />
        <SkeletonBlock className="h-32" />
        <SkeletonBlock className="h-32" />
      </div>
      <SkeletonBlock className="h-40" />
      <SkeletonBlock className="h-72" />
      <SkeletonBlock className="h-72" />
    </div>
  );
}

export function PlayerRivalriesErrorState() {
  return (
    <div
      className="grid place-items-center rounded-2xl border border-border bg-card p-8 text-center sm:p-10"
      role="alert"
    >
      <AlertTriangle className="h-8 w-8 text-warning" aria-hidden="true" />
      <h1 className="mt-4 text-base font-black">رقابت‌ها بارگذاری نشد</h1>
      <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
        دریافت آخرین سابقه رودررو انجام نشد. دوباره تلاش کن.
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

