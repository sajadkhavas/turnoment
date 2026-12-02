import { RatingWithTier } from "@/components/competitive/rank-emblem";
import { HomeEloChart } from "./home-elo-chart";
import { useEffect, useRef, useState } from "react";
import { Link, useLoaderData } from "@tanstack/react-router";
import {
  fetchHomeRanking,
  loadHomeRanking,
} from "@/lib/home-ranking-live";
import { Crown, Medal, Trophy, Minus, TrendingDown, TrendingUp } from "lucide-react";
import type {
  PlayerRankingPageData,
} from "@/lib/player-ranking-contract";
import { formatNumber } from "@/lib/format";

function Trend({ trend }: { trend: "up" | "down" | "flat" }) {
  if (trend === "up") return <TrendingUp className="h-4 w-4 text-success" aria-label="صعودی" />;
  if (trend === "down") return <TrendingDown className="h-4 w-4 text-destructive" aria-label="نزولی" />;
  return <Minus className="h-4 w-4 text-muted-foreground" aria-label="بدون تغییر" />;
}

export function PlayerRanking() {
  const initial = useLoaderData({
    from: "/",
    select: (data) => data.homeRanking,
  });

  const [page, setPage] =
    useState<PlayerRankingPageData | null>(initial);

  const [pending, setPending] =
    useState<string | null>(null);

  const [failed, setFailed] =
    useState(false);

  const generation = useRef(0);

  useEffect(() => {
    generation.current += 1;
    setPage(initial);
    setPending(null);
    setFailed(false);
  }, [initial]);

  async function changeGame(slug?: string) {
    const current = ++generation.current;

    setPending(slug ?? "refresh");
    setFailed(false);

    try {
      const result = slug
        ? await fetchHomeRanking(
            slug,
            page?.activeQuery.season,
          )
        : await loadHomeRanking();

      if (!result)
        throw new Error("Ranking unavailable");

      if (generation.current === current)
        setPage(result);

    } catch {
      if (generation.current === current)
        setFailed(true);

    } finally {
      if (generation.current === current)
        setPending(null);
    }
  }

  const active = page?.activeQuery.game;
  const rankingGames = page?.filters.games ?? [];

  const rows = (page?.items ?? []).map((r) => ({
    rank: r.rank,
    player: r.gamerTag,
    username: r.username,
    playerId: r.playerId,
    city: r.city.name,
    points: r.rating,
    played: r.played,
    wins: r.wins,
    trend: r.movement.direction,
  }));

  const season = page?.filters.seasons.find(
    (s) => s.slug === page.activeQuery.season,
  );


  const orderedGames = [...rankingGames].sort((a, b) => {
    const preferred = initial?.activeQuery.game;

    if (a.slug === preferred && b.slug !== preferred)
      return -1;

    if (b.slug === preferred && a.slug !== preferred)
      return 1;

    const av = a.slug.match(/^fc-(\d+)$/);
    const bv = b.slug.match(/^fc-(\d+)$/);

    if (av && bv)
      return Number(bv[1]) - Number(av[1]);

    if (av) return -1;
    if (bv) return 1;

    return a.name.localeCompare(b.name, "en");
  });

  function rankBadge(rank: number) {
    const tone = rank === 1
      ? "border-amber-400/30 bg-amber-400/10 text-amber-300"
      : rank === 2
      ? "border-slate-300/20 bg-slate-300/10 text-slate-300"
      : rank === 3
      ? "border-orange-400/25 bg-orange-400/10 text-orange-300"
      : "border-primary/20 bg-primary/5 text-primary";

    return (
      <span
        data-rank-place={rank}
        className={`inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-2 font-mono-num text-xs font-black ${tone}`}
      >
        {rank === 1
          ? <Crown className="size-4" aria-hidden="true" />
          : rank <= 3
          ? <Medal className="size-4" aria-hidden="true" />
          : null}
        {formatNumber(rank)}
      </span>
    );
  }

  return (
    <section
      data-home-elo-ranking="true"
      data-home-compact-ranking="true"
      dir="rtl"
      style={{ direction: "rtl", textAlign: "right" }}
      className="border-y border-primary/10 bg-gradient-to-b from-primary/[0.04] to-background"
    >
      <div className="mx-auto w-full min-w-0 max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">

        <header className="mb-4 flex items-center gap-3 sm:mb-6">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-primary/30 bg-primary/10 text-primary sm:size-14">
            <Trophy className="size-5 sm:size-7" aria-hidden="true" />
          </span>

          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-black text-foreground sm:text-2xl">
              رتبه‌بندی بازیکنان
            </h2>
            <p className="mt-1 text-[11px] text-muted-foreground sm:text-sm">
              {season?.label ?? "رقابت‌های رسمی"} · امتیاز Elo
            </p>
          </div>
        </header>

        <div
          dir="rtl"
          role="tablist"
          aria-label="انتخاب بازی"
          className="mb-3 flex w-full min-w-0 flex-nowrap gap-1.5 overflow-x-auto rounded-xl border border-border bg-card/60 p-1.5 sm:mb-4"
          style={{ scrollbarWidth: "thin" }}
        >
          {orderedGames.map((g) => (
            <button
              key={g.slug}
              type="button"
              role="tab"
              aria-selected={active === g.slug}
              onClick={() => void changeGame(g.slug)}
              className={`min-h-10 shrink-0 whitespace-nowrap rounded-lg border px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                active === g.slug
                  ? "border-primary/60 bg-primary/15 text-primary"
                  : "border-transparent bg-background/40 text-muted-foreground hover:border-primary/30 hover:text-foreground"
              }`}
            >
              <bdi>{g.name}</bdi>
            </button>
          ))}
        </div>

        {pending && (
          <p role="status" className="mb-3 text-xs text-muted-foreground">
            در حال دریافت رتبه‌بندی...
          </p>
        )}

        {failed && (
          <p role="alert" className="mb-3 text-xs">
            دریافت اطلاعات انجام نشد.
            <button type="button"
              onClick={() => void changeGame(active)}
              className="mx-2 text-primary">
              تلاش دوباره
            </button>
          </p>
        )}

        {!page && !pending && !failed && (
          <button type="button"
            onClick={() => void changeGame()}
            className="mb-3 text-primary">
            دریافت رتبه‌بندی
          </button>
        )}

        {page && !rows.length && !pending && (
          <p className="rounded-xl border border-border p-4 text-sm text-muted-foreground">
            هنوز نتیجه رسمی برای این بازی در این فصل ثبت نشده است.
          </p>
        )}

        {page && !pending && !failed &&
          page.activeQuery.game === active &&
          rows.length > 0 && (
            <HomeEloChart
              key={`${page.activeQuery.game}:${page.activeQuery.season}`}
              game={page.activeQuery.game}
              season={page.activeQuery.season}
            />
          )}

        <div className="hidden max-h-[420px] overflow-auto rounded-2xl border border-primary/15 bg-card md:block">
          <table dir="rtl" className="w-full table-fixed text-right text-sm">
            <colgroup>
              <col style={{ width: "10%" }} />
              <col style={{ width: "28%" }} />
              <col style={{ width: "14%" }} />
              <col style={{ width: "15%" }} />
              <col style={{ width: "12%" }} />
              <col style={{ width: "10%" }} />
              <col style={{ width: "11%" }} />
            </colgroup>

            <thead className="sticky top-0 z-10 bg-[#171321] text-xs text-muted-foreground">
              <tr>
                {["رتبه", "بازیکن", "شهر", "امتیاز", "مسابقات", "برد", "روند"].map((label) => (
                  <th key={label} scope="col" className="px-3 py-3 text-right font-bold">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.playerId}
                  className={`border-t border-border/60 transition-colors hover:bg-primary/[0.06] ${
                    r.rank === 1 ? "bg-amber-400/[0.035]" : ""
                  }`}
                >
                  <td className="px-3 py-2.5">{rankBadge(r.rank)}</td>

                  <td className="break-words px-3 py-2.5 font-bold">
                    <Link to="/players/$username"
                      params={{ username: r.username }}
                      className="hover:text-primary">
                      <bdi>{r.player}</bdi>
                    </Link>
                  </td>

                  <td className="px-3 py-2.5 text-muted-foreground">{r.city}</td>

                  <td className="px-3 py-2.5 font-mono-num text-base font-black text-secondary">
                    <RatingWithTier rating={r.points} played={r.played}>{formatNumber(r.points)}</RatingWithTier>
                  </td>

                  <td className="px-3 py-2.5 font-mono-num">{formatNumber(r.played)}</td>

                  <td className="px-3 py-2.5 font-mono-num font-bold text-success">
                    {formatNumber(r.wins)}
                  </td>

                  <td className="px-3 py-2.5">
                    <Trend trend={r.trend} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul
          data-home-mobile-ranking="compact"
          dir="rtl"
          className="grid max-h-[380px] gap-1.5 overflow-y-auto md:hidden"
        >
          {rows.map((r) => (
            <li
              key={r.playerId}
              className={`flex min-w-0 items-center gap-2 rounded-xl border bg-card px-2.5 py-2.5 ${
                r.rank === 1
                  ? "border-amber-400/20"
                  : "border-border"
              }`}
            >
              {rankBadge(r.rank)}

              <div className="min-w-0 flex-1">
                <Link
                  to="/players/$username"
                  params={{ username: r.username }}
                  className="block break-words text-xs font-black hover:text-primary"
                >
                  <bdi>{r.player}</bdi>
                </Link>

                <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                  {r.city} · {formatNumber(r.played)} بازی · {formatNumber(r.wins)} برد
                </p>
              </div>

              <div className="shrink-0 text-left">
                <p className="font-mono-num text-sm font-black text-secondary">
                  <RatingWithTier rating={r.points} played={r.played}>{formatNumber(r.points)}</RatingWithTier>
                </p>
                <p className="text-[10px] text-muted-foreground">Elo</p>
              </div>

              <Trend trend={r.trend} />
            </li>
          ))}
        </ul>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-muted-foreground">
            نتایج رسمی ثبت‌شده
          </span>

          <Link
            to="/ranking"
            search={{ game: active, season: page?.activeQuery.season }}
            className="inline-flex min-h-10 items-center rounded-lg border border-primary/20 bg-primary/5 px-3 text-xs font-bold text-primary hover:bg-primary/10"
          >
            مشاهده رتبه‌بندی کامل
          </Link>
        </div>
      </div>
    </section>
  );
}
