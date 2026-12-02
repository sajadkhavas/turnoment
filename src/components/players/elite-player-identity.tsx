import { useEffect, useId, useState } from "react";
import {
  Trophy,
  Flame,
  ShieldCheck,
  TrendingUp,
  Target,
  Crown,
  RotateCcw,
} from "lucide-react";
import { z } from "zod";

import { competitiveTier } from "@/lib/competitive-tier";
import { RankEmblem } from "@/components/competitive/rank-emblem";

import type {
  PublicPlayerProfileData,
} from "@/lib/public-player-profile-contract";

const count = z.number().int().nonnegative();

export const eliteSchema = z.object({
  playerId: z.string().uuid(),
  username: z.string(),
  xp: count,
  level: count.min(1),
  levelStartXp: count,
  nextLevelXp: count,
  progressPercent: count.max(99),
  remainingXp: count,
  honors: z.object({
    gold: count,
    silver: count,
    bronze: count,
  }).strict(),
  form: z.object({
    played: count,
    wins: count,
    losses: count,
    draws: count,
    currentWinStreak: count,
    bestWinStreak: count,
    winRate: count.max(100).nullable(),
    recent: z.array(
      z.enum(["win", "loss", "draw"]),
    ).max(5),
  }).strict(),
  histories: z.array(z.object({
    snapshotId: z.string(),
    points: z.array(count).min(2).max(13),
  }).strict()).max(24),
}).strict().refine(
  (v) =>
    v.form.played ===
      v.form.wins + v.form.losses + v.form.draws &&
    v.form.currentWinStreak <= v.form.bestWinStreak &&
    v.form.bestWinStreak <= v.form.wins &&
    v.xp >= v.levelStartXp &&
    v.xp < v.nextLevelXp &&
    v.remainingXp === v.nextLevelXp - v.xp,
);

type EliteData = z.infer<typeof eliteSchema>;
type Medal = "gold" | "silver" | "bronze";

const n = (value: number) => value.toLocaleString("fa-IR");

const medalColors = {
  gold: ["#fff4ba", "#e7b64f", "#754013"],
  silver: ["#f1f5ff", "#a9bacc", "#46566d"],
  bronze: ["#ffe0b9", "#c18153", "#653722"],
};

export function IdentityRank({
  profile,
}: {
  profile: PublicPlayerProfileData;
}) {
  const snapshot = profile.competitiveSnapshots.find(
    (s) => s.played > 0 && s.rank !== null,
  );

  const rank = snapshot
    ? competitiveTier(snapshot.rating, snapshot.played)
    : null;

  if (!snapshot || !rank) {
    return (
      <span className="max-w-16 text-center text-[9px] leading-4 text-slate-400 sm:max-w-none sm:text-xs">
        بدون درجه رقابتی
      </span>
    );
  }

  return (
    <div
      data-identity-rank={rank.tier.key}
      data-compact-rank-badge="true"
      title={`${snapshot.game.name} · ${snapshot.season.label}`}
      className="flex w-[64px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl border border-white/10 bg-black/20 px-1 py-1.5 sm:w-auto sm:min-w-36 sm:max-w-64 sm:flex-row sm:gap-3 sm:rounded-2xl sm:px-3 sm:py-2.5"
    >
      <div
        data-rank-icon-box="true"
        className="grid size-9 shrink-0 place-items-center overflow-hidden sm:size-12 lg:size-16 [&_svg]:block [&_svg]:h-full [&_svg]:w-full [&_svg]:max-h-full [&_svg]:max-w-full"
      >
        <RankEmblem tier={rank.tier} />
      </div>

      <div className="min-w-0 text-center sm:text-start">
        <p
          dir="ltr"
          className="break-words text-[8px] font-black uppercase leading-tight sm:text-sm lg:text-lg"
          style={{ color: rank.tier.light }}
        >
          {rank.tier.key}
        </p>

        <p dir="ltr"
          className="mt-1 text-[9px] font-bold tabular-nums text-slate-200 sm:text-xs">
          {n(snapshot.rating)} Elo
        </p>

        <p className="mt-1 hidden break-words text-[10px] leading-5 text-slate-400 sm:block">
          {snapshot.game.name}
          {" · "}
          {snapshot.season.label}
          {" · "}
          {snapshot.ratingType === "tournament" ? "تورنمنت" : "چالش"}
        </p>
      </div>
    </div>
  );
}

function HonorArt({
  kind,
  earned,
}: {
  kind: Medal;
  earned: boolean;
}) {
  const id = useId();
  const metal = `${id}-metal`;
  const glow = `${id}-glow`;
  const [light, middle, dark] = earned
    ? medalColors[kind]
    : ["#9295a3", "#555966", "#252833"];

  return (
    <svg viewBox="0 0 160 170"
      aria-hidden="true"
      className="mx-auto h-20 w-20 sm:h-28 sm:w-28">
      <defs>
        <linearGradient id={metal} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop stopColor={dark}/>
          <stop offset=".18" stopColor={light}/>
          <stop offset=".4" stopColor={middle}/>
          <stop offset=".58" stopColor={dark}/>
          <stop offset=".8" stopColor={light}/>
          <stop offset="1" stopColor={middle}/>
        </linearGradient>

        <radialGradient id={glow}>
          <stop stopColor={middle} stopOpacity=".4"/>
          <stop offset="1" stopColor={middle} stopOpacity="0"/>
        </radialGradient>
      </defs>

      <circle cx="80" cy="85" r="79"
        fill={`url(#${glow})`}/>

      <ellipse cx="80" cy="151" rx="57" ry="12"
        fill={dark}/>

      {kind === "gold" ? (
        <>
          <path
            d="M43 32H10V53Q10 87 49 90M117 32H150V53Q150 87 111 90"
            fill="none"
            stroke={`url(#${metal})`}
            strokeWidth="9"/>

          <path
            d="M35 18H125L117 67Q113 101 80 110Q47 101 43 67Z"
            fill={`url(#${metal})`}
            stroke={light}
            strokeWidth="1.5"/>

          <path
            d="M72 106H88V134H110V145H50V134H72Z"
            fill={`url(#${metal})`}/>

          <path
            d="M80 34L88 51L108 54L94 68L98 88L80 78L62 88L66 68L52 54L72 51Z"
            fill={light}
            stroke={dark}/>

          <path d="M48 22L55 70L70 96"
            stroke={light}
            strokeWidth="2"
            fill="none"
            opacity=".7"/>
        </>
      ) : (
        <>
          <path
            d="M43 6L68 6L112 78L82 89ZM117 6H92L48 78L78 89Z"
            fill={earned ? "#4c3675" : "#282c35"}
            stroke={middle}/>

          <path
            d="M80 45L122 67L138 111L116 147L80 163L44 147L22 111L38 67Z"
            fill={`url(#${metal})`}
            stroke={light}
            strokeWidth="2"/>

          <circle cx="80" cy="105" r="43"
            fill={dark}
            stroke={light}/>

          <circle cx="80" cy="105" r="36"
            fill={`url(#${metal})`}/>

          <text
            x="80" y="122"
            textAnchor="middle"
            fontSize="46"
            fontWeight="900"
            fill={dark}>
            {kind === "silver" ? "2" : "3"}
          </text>
        </>
      )}

      {earned && (
        <path
          d="M25 14L28 4L31 14L28 24ZM136 124L140 111L144 124L140 137Z"
          fill={light}/>
      )}
    </svg>
  );
}

function StreakArt({ value }: { value: number }) {
  const id = useId();
  const metal = `${id}-flame`;

  const colors = value >= 10
    ? ["#f2d5ff", "#a855f7", "#5b21b6"]
    : value >= 5
      ? ["#fff2b0", "#facc15", "#a16207"]
      : value > 0
        ? ["#ffe2a1", "#fb923c", "#b52d29"]
        : ["#a0a5b0", "#626775", "#282c35"];

  return (
    <svg viewBox="0 0 130 140"
      aria-hidden="true"
      className="size-24 shrink-0 sm:size-28">
      <defs>
        <linearGradient id={metal} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop stopColor={colors[0]}/>
          <stop offset=".48" stopColor={colors[1]}/>
          <stop offset="1" stopColor={colors[2]}/>
        </linearGradient>
      </defs>

      <path
        d="M65 6L122 37L116 97L65 138L14 97L8 37Z"
        fill="#211822"
        stroke={colors[1]}/>

      <path
        d="M65 2C88 36 52 41 93 66C105 46 100 35 100 35C138 87 102 129 65 129C22 129 7 87 40 48C35 75 58 66 54 48C51 28 72 18 65 2Z"
        fill={`url(#${metal})`}
        stroke={colors[0]}/>

      <path
        d="M65 52C55 77 88 85 76 101C94 86 99 118 65 130C35 116 32 91 47 80C45 100 66 90 65 52Z"
        fill={colors[0]}/>

      <circle cx="65" cy="105" r="21"
        fill="#1b1320"
        stroke={colors[0]}/>

      <text x="65" y="113"
        fontSize={value >= 100 ? "16" : "24"}
        textAnchor="middle"
        fontWeight="900"
        fill={colors[0]}>
        {value}
      </text>
    </svg>
  );
}

export function EloHistoryArt({
  points,
}: {
  points: number[];
}) {
  const id = useId();

  if (points.length < 2) return null;

  const low = Math.min(...points) - 5;
  const high = Math.max(...points) + 5;
  const span = Math.max(1, high - low);

  const xy = points.map((value, i) => ({
    x: 16 + i * 288 / (points.length - 1),
    y: 112 - (value - low) / span * 94,
  }));

  const line = xy.map(
    (p, i) => `${i ? "L" : "M"}${p.x},${p.y}`,
  ).join(" ");

  const delta = points[points.length - 1] - points[0];
  const color = delta >= 0 ? "#a78bfa" : "#fb7185";

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="text-slate-400">
          تغییر امتیاز در بازه نمایش
        </span>
        <span dir="ltr"
          className={delta >= 0 ? "text-emerald-300" : "text-rose-300"}>
          {delta > 0 ? "+" : ""}{delta} Elo
        </span>
      </div>

      <svg viewBox="0 0 320 132"
        className="h-auto w-full"
        role="img"
        aria-label={`روند امتیاز از ${points[0]} تا ${points[points.length - 1]}`}>
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop stopColor={color} stopOpacity=".28"/>
            <stop offset="1" stopColor={color} stopOpacity="0"/>
          </linearGradient>
        </defs>

        {[20, 45, 70, 95, 120].map((y) => (
          <line key={y}
            x1="16" y1={y} x2="304" y2={y}
            stroke="#392e4c"
            strokeDasharray="3 5"/>
        ))}

        <path d={`${line} L304,124 L16,124 Z`}
          fill={`url(#${id})`}/>

        <path d={line}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"/>

        {xy.map((p, i) => (
          <circle key={i}
            cx={p.x} cy={p.y}
            r="3.5"
            fill={color}
            stroke="#e9ddff"
            strokeWidth="1">
            <title>{points[i]}</title>
          </circle>
        ))}
      </svg>

      <div dir="ltr" className="flex justify-between text-xs text-slate-400">
        <span>{n(points[0])}</span>
        <span>{n(points[points.length - 1])}</span>
      </div>
    </div>
  );
}

export function ElitePlayerIdentity({
  profile,
}: {
  profile: PublicPlayerProfileData;
}) {
  const [data, setData] = useState<EliteData | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [scope, setScope] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;

    setData(null);
    setFailed(false);
    setScope("");

    const timeout = setTimeout(
      () => controller.abort(), 12000,
    );

    fetch(
      `/api/v1/players/${encodeURIComponent(profile.username)}/elite/`,
      {
        credentials: "omit",
        cache: "no-store",
        signal: controller.signal,
      },
    ).then(async (response) => {
      if (!response.ok) throw new Error();

      const result = eliteSchema.parse(
        await response.json(),
      );

      if (
        result.playerId !== profile.playerId ||
        result.username !== profile.username
      ) {
        throw new Error("Identity mismatch");
      }

      if (!disposed) setData(result);
    }).catch(() => {
      if (!disposed) setFailed(true);
    }).finally(() => clearTimeout(timeout));

    return () => {
      disposed = true;
      controller.abort();
      clearTimeout(timeout);
    };
  }, [profile.playerId, profile.username, retry]);

  const visible = data?.playerId === profile.playerId
    ? data
    : null;

  const histories = visible?.histories.filter((h) => {
    const snapshot = profile.competitiveSnapshots.find(
      (s) => s.snapshotId === h.snapshotId,
    );

    return snapshot &&
      h.points[h.points.length - 1] === snapshot.rating;
  }) ?? [];

  const active = histories.find(
    (h) => h.snapshotId === scope,
  ) ?? histories[0];

  return (
    <section
      dir="rtl"
      data-elite-player-identity="true"
      className="mt-4 overflow-hidden rounded-3xl border border-violet-400/20 bg-[#110d1b] p-3 text-white sm:mt-6 sm:p-6"
    >
      <header className="mb-4 flex items-center justify-between">
        <div>
          <p dir="ltr" className="text-right text-[9px] font-black tracking-[.18em] text-violet-300">
            ELITE PLAYER / COMPETITIVE RECORD
          </p>
          <h2 className="mt-2 text-lg font-black sm:text-2xl">
            هویت رقابتی بازیکن
          </h2>
        </div>

        <ShieldCheck className="size-5 text-emerald-300"/>
      </header>

      {!visible ? (
        <div role={failed ? "alert" : "status"}
          className="rounded-2xl bg-white/5 p-7 text-center text-xs text-slate-400">
          {failed
            ? "دریافت آمار رقابتی انجام نشد."
            : "در حال دریافت آمار رسمی..."}

          {failed && (
            <button type="button"
              onClick={() => setRetry((v) => v + 1)}
              className="mx-auto mt-3 flex min-h-11 items-center gap-2 text-violet-300">
              <RotateCcw className="size-3"/>
              تلاش دوباره
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-violet-400/20 bg-gradient-to-l from-[#332047] to-[#191322] p-4 sm:p-5">
            <div className="flex items-center gap-4">
              <div className="grid size-16 shrink-0 place-items-center rounded-2xl border border-violet-200/30 bg-gradient-to-br from-violet-400/30 to-violet-900/20 sm:size-20">
                <div className="text-center">
                  <Crown className="mx-auto size-4 text-violet-200"/>
                  <p className="text-2xl font-black text-violet-100 sm:text-3xl">
                    {n(visible.level)}
                  </p>
                  <p className="text-[8px] tracking-widest">
                    LEVEL
                  </p>
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-violet-200">
                  تجربه رقابت‌های عمومی
                </p>

                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-1">
                  <p className="text-lg font-black">
                    {n(visible.xp)} XP
                  </p>

                  <span className="text-[10px] text-slate-400">
                    هدف: {n(visible.nextLevelXp)}
                  </span>
                </div>

                <div
                  dir="ltr"
                  role="progressbar"
                  aria-label="پیشرفت سطح عمومی"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={visible.progressPercent}
                  className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-700 via-violet-400 to-cyan-200"
                    style={{ width: `${visible.progressPercent}%` }}
                  />
                </div>

                <p className="mt-2 text-[10px] text-slate-400">
                  {n(visible.remainingXp)} XP تا سطح بعدی
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-3">
            {([
              ["نرخ برد", visible.form.winRate === null ? "—" : `${n(visible.form.winRate)}٪`],
              ["برد", n(visible.form.wins)],
              ["مسابقه", n(visible.form.played)],
            ] as const).map(([label, value]) => (
              <article key={label}
                className="rounded-xl border border-white/5 bg-white/[0.035] p-3 text-center">
                <Target className="mx-auto size-4 text-violet-300"/>
                <p className="mt-2 text-xl font-black sm:text-2xl">
                  {value}
                </p>
                <p className="mt-1 text-[10px] text-slate-400">
                  {label}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-amber-300/10 bg-[#211b22] p-3 sm:p-4">
              <h3 className="flex items-center gap-2 text-sm font-black text-amber-200">
                <Trophy className="size-4"/>
                تالار افتخارات
              </h3>

              <div className="mt-2 grid grid-cols-3 gap-1">
                {([
                  ["gold", "طلا"],
                  ["silver", "نقره"],
                  ["bronze", "برنز"],
                ] as const).map(([kind, label]) => (
                  <div key={kind}
                    data-public-honor={kind}
                    data-earned={visible.honors[kind] > 0}
                    className="min-w-0 text-center">

                    <HonorArt kind={kind}
                      earned={visible.honors[kind] > 0}/>

                    <p className="text-lg font-black"
                      style={{ color: medalColors[kind][0] }}>
                      {n(visible.honors[kind])}
                    </p>

                    <p className="text-[10px] text-slate-400">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-orange-400/15 bg-[#251920] p-3 sm:p-4">
              <h3 className="flex items-center gap-2 text-sm font-black text-orange-200">
                <Flame className="size-4"/>
                WIN STREAK
              </h3>

              <div className="flex items-center gap-3">
                <StreakArt value={visible.form.currentWinStreak}/>

                <div className="min-w-0">
                  <p className="text-lg font-black sm:text-2xl">
                    {n(visible.form.currentWinStreak)} برد متوالی
                  </p>

                  <p className="mt-2 text-xs text-orange-200">
                    بهترین رکورد: {n(visible.form.bestWinStreak)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-1">
                {Array.from({ length: 5 }, (_, i) => {
                  const value = visible.form.recent[i];

                  return (
                    <div key={i}
                      className={
                        "rounded-lg border py-2 text-center text-xs font-black " +
                        (value === "win"
                          ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                          : value === "loss"
                            ? "border-rose-400/25 bg-rose-400/10 text-rose-300"
                            : "border-white/10 bg-white/5 text-slate-400")
                      }
                      aria-label={value === "win" ? "برد" : value === "loss" ? "باخت" : value === "draw" ? "مساوی" : "بدون مسابقه"}>
                      {value === "win" ? "W"
                        : value === "loss" ? "L"
                        : value === "draw" ? "D"
                        : "—"}
                    </div>
                  );
                })}
              </div>

              <p className="mt-2 text-[10px] text-slate-400">
                جدیدترین نتیجه ابتدا
              </p>
            </div>
          </div>

          <div className="mt-3 rounded-2xl border border-violet-300/10 bg-[#1a1526] p-3 sm:p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-black">
              <TrendingUp className="size-4 text-violet-300"/>
              روند واقعی Elo
            </h3>

            {active ? (
              <>
                <select
                  aria-label="بازی و فصل نمودار"
                  value={active.snapshotId}
                  onChange={(e) => setScope(e.target.value)}
                  className="mb-4 min-h-11 w-full rounded-xl border border-white/10 bg-[#251d34] px-3 text-xs text-white"
                >
                  {histories.map((h) => {
                    const snapshot = profile.competitiveSnapshots.find(
                      (s) => s.snapshotId === h.snapshotId,
                    );

                    return (
                      <option key={h.snapshotId}
                        value={h.snapshotId}>
                        {snapshot?.game.name} · {snapshot?.season.label}
                      </option>
                    );
                  })}
                </select>

                <EloHistoryArt points={active.points}/>
              </>
            ) : (
              <p className="py-5 text-center text-xs text-slate-400">
                تاریخچه کامل عمومی برای نمایش نمودار موجود نیست.
              </p>
            )}
          </div>

          <p className="mt-4 text-center text-[10px] leading-5 text-slate-400">
            آمار این کارت مربوط به تورنمنت‌های انفرادی عمومی و پایان‌یافته است؛
            تجربه کامل حساب و چالش‌های خصوصی در داشبورد شخصی نمایش داده می‌شود.
          </p>
        </>
      )}
    </section>
  );
}
