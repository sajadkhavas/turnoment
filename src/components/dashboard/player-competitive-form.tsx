import { useEffect, useId, useState } from "react";
import {
  Flame,
  Trophy,
  Target,
  TrendingUp,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { z } from "zod";

const count = z.number().int().nonnegative();

const matchSchema = z.object({
  matchId: z.string().uuid(),
  game: z.string(),
  competition: z.string(),
  kind: z.enum(["tournament", "challenge"]),
  outcome: z.enum(["win", "loss", "draw"]),
  score: count,
  opponentScore: count,
  finalizedAt: z.string().datetime({ offset: true }),
}).strict().refine(
  (m) => m.outcome === (
    m.score > m.opponentScore
      ? "win"
      : m.score < m.opponentScore
        ? "loss"
        : "draw"
  ),
);

const formSchema = z.object({
  played: count,
  wins: count,
  losses: count,
  draws: count,
  currentWinStreak: count,
  bestWinStreak: count,
  winRate: count.max(100).nullable(),
  recent: z.array(matchSchema).max(5),
}).strict().refine(
  (v) =>
    v.played === v.wins + v.losses + v.draws &&
    v.currentWinStreak <= v.bestWinStreak &&
    v.bestWinStreak <= v.wins &&
    v.recent.length === Math.min(v.played, 5) &&
    new Set(v.recent.map((m) => m.matchId)).size === v.recent.length &&
    v.winRate === (
      v.played ? Math.floor(100 * v.wins / v.played) : null
    ),
);

export const competitiveFormSchema = z.object({
  playerId: z.string().uuid(),
  all: formSchema,
  tournament: formSchema,
  challenge: formSchema,
}).strict().refine(
  (v) =>
    v.all.played === v.tournament.played + v.challenge.played &&
    v.all.wins === v.tournament.wins + v.challenge.wins &&
    v.all.losses === v.tournament.losses + v.challenge.losses &&
    v.all.draws === v.tournament.draws + v.challenge.draws,
);

type Form = z.infer<typeof formSchema>;
type Data = z.infer<typeof competitiveFormSchema>;
type Scope = "all" | "tournament" | "challenge";

const number = (n: number) => n.toLocaleString("fa-IR");

const scopes: { key: Scope; title: string }[] = [
  { key: "all", title: "همه رقابت‌ها" },
  { key: "tournament", title: "تورنمنت" },
  { key: "challenge", title: "چالش" },
];

const outcomeMeta = {
  win: {
    symbol: "W",
    title: "پیروزی",
    color: "#6ee7b7",
    bg: "#10362e",
    border: "#297a5c",
  },
  loss: {
    symbol: "L",
    title: "شکست",
    color: "#fda4af",
    bg: "#3d1c29",
    border: "#8c3d53",
  },
  draw: {
    symbol: "D",
    title: "مساوی",
    color: "#cbd5e1",
    bg: "#26303c",
    border: "#536174",
  },
};

function FlameEmblem({ streak }: { streak: number }) {
  const id = useId();
  const hot = `${id}-hot`;
  const glow = `${id}-glow`;
  const metal = `${id}-metal`;

  const active = streak > 0;
  const elite = streak >= 5;
  const legendary = streak >= 10;

  const bright = legendary
    ? "#f5d0fe"
    : elite
      ? "#fff4b5"
      : active
        ? "#ffd28c"
        : "#9ca3af";

  const middle = legendary
    ? "#c084fc"
    : elite
      ? "#facc15"
      : active
        ? "#fb923c"
        : "#64748b";

  const dark = legendary
    ? "#6d28d9"
    : active
      ? "#a52b23"
      : "#283240";

  return (
    <svg
      viewBox="0 0 180 190"
      aria-hidden="true"
      className="size-28 shrink-0 sm:size-44"
    >
      <defs>
        <linearGradient id={hot} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={bright} />
          <stop offset=".44" stopColor={middle} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>

        <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={bright} />
          <stop offset=".48" stopColor={dark} />
          <stop offset=".75" stopColor={middle} />
          <stop offset="1" stopColor={bright} />
        </linearGradient>

        <radialGradient id={glow}>
          <stop stopColor={middle} stopOpacity=".3" />
          <stop offset="1" stopColor={middle} stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="90" cy="95" r="89" fill={`url(#${glow})`} />

      <path
        d="M90 13L158 49L149 135L90 183L31 135L22 49Z"
        fill="#211823"
        stroke={`url(#${metal})`}
        strokeWidth="2"
      />

      <path
        d="M90 27L145 57L137 128L90 166L43 128L35 57Z"
        fill="#140f19"
        stroke={dark}
        strokeWidth="2"
      />

      {elite && (
        <path
          d="M36 67L6 42L16 99L39 132M144 67L174 42L164 99L141 132"
          stroke={`url(#${metal})`}
          strokeWidth="6"
          fill="none"
        />
      )}

      <g fill={`url(#${hot})`} stroke={bright} strokeWidth=".8">
        <path d="M90 10C117 43 70 54 116 84C130 62 126 46 126 46C167 105 126 156 90 156C47 156 18 111 53 65C48 95 78 84 73 64C69 43 91 29 90 10Z" />
      </g>

      <path
        d="M90 66C82 91 112 102 101 116C122 103 125 142 90 157C54 146 48 118 68 101C60 129 88 110 90 66Z"
        fill={bright}
        opacity=".95"
      />

      <ellipse cx="90" cy="126" rx="33" ry="28"
        fill="#17101b" stroke={bright} strokeWidth="1.5" />

      <text
        x="90"
        y="136"
        textAnchor="middle"
        fontSize={streak >= 1000 ? "22" : "32"}
        fontWeight="900"
        fill={bright}
      >
        {streak}
      </text>

      <path
        d="M90 171L99 179L90 188L81 179Z"
        fill={`url(#${metal})`}
      />

      {active && (
        <g fill={bright}>
          <path d="M29 36L32 27L35 36L32 45Z" />
          <path d="M150 25L154 13L158 25L154 37Z" />
          <circle cx="165" cy="116" r="2" />
        </g>
      )}
    </svg>
  );
}

export function CompetitiveFormBody({ data }: { data: Form }) {
  return (
    <>
      <div className="relative flex items-center gap-2 sm:gap-6">
        <FlameEmblem streak={data.currentWinStreak} />

        <div className="min-w-0 flex-1">
          <p dir="ltr"
            className="text-right text-[10px] font-black tracking-widest text-orange-300">
            WIN STREAK
          </p>

          <p className="mt-1 text-xl font-black sm:text-4xl">
            {number(data.currentWinStreak)} برد متوالی
          </p>

          <div className="mt-3 flex items-center gap-2 text-xs text-amber-200 sm:text-sm">
            <Trophy className="size-4 shrink-0" />
            <span>
              بهترین رکورد: {number(data.bestWinStreak)}
            </span>
          </div>

          <p className="mt-2 text-[10px] leading-5 text-slate-400 sm:text-xs">
            {data.played === 0
              ? "هنوز مسابقه رسمی ثبت نشده است."
              : data.currentWinStreak > 0
                ? "روند پیروزی فعال است."
                : "رکورد فعلی برد متوالی صفر است."}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-1.5 sm:gap-3">
        {[
          {
            title: "نرخ برد",
            value: data.winRate === null ? "—" : `${number(data.winRate)}٪`,
            Icon: Target,
            tone: "text-violet-300",
          },
          {
            title: "پیروزی",
            value: number(data.wins),
            Icon: TrendingUp,
            tone: "text-emerald-300",
          },
          {
            title: "شکست",
            value: number(data.losses),
            Icon: Flame,
            tone: "text-rose-300",
          },
        ].map(({ title, value, Icon, tone }) => (
          <article key={title}
            className="rounded-xl border border-white/5 bg-white/[0.035] p-2 text-center sm:p-4">
            <Icon className={`mx-auto size-4 sm:size-5 ${tone}`} />
            <p className={`mt-2 text-lg font-black tabular-nums sm:text-2xl ${tone}`}>
              {value}
            </p>
            <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
              {title}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/5 px-3 py-2 text-[10px] text-slate-400 sm:text-xs">
        <span>{number(data.played)} مسابقه رسمی</span>
        <span>{number(data.draws)} مساوی</span>
      </div>

      <div className="mt-5 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-black sm:text-sm">
            فرم ۵ مسابقه اخیر
          </h3>
          <span className="text-[9px] text-slate-400">
            جدیدترین ابتدا
          </span>
        </div>

        <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-3">
          {Array.from({ length: 5 }, (_, i) => {
            const match = data.recent[i];

            if (!match) {
              return (
                <div key={`empty-${i}`}
                  className="rounded-xl border border-dashed border-white/10 py-3 text-center text-slate-600"
                  aria-label="بدون مسابقه">
                  —
                </div>
              );
            }

            const meta = outcomeMeta[match.outcome];

            return (
              <div
                key={match.matchId}
                data-form-outcome={match.outcome}
                title={`${meta.title} · ${match.game} · ${match.competition}`}
                className="min-w-0 rounded-xl border py-2 text-center sm:py-3"
                style={{
                  color: meta.color,
                  background: meta.bg,
                  borderColor: meta.border,
                }}
              >
                <p className="text-base font-black sm:text-xl">
                  {meta.symbol}
                </p>
                <p dir="ltr"
                  className="mt-1 text-[10px] font-bold sm:text-xs">
                  {number(match.score)}–{number(match.opponentScore)}
                </p>
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-center text-[10px] text-slate-500">
          W پیروزی · L شکست · D مساوی
        </p>

        {data.recent.length > 0 && (
          <details className="mt-3 rounded-xl border border-white/10 bg-white/[0.02]">
            <summary className="cursor-pointer p-3 text-xs font-bold text-slate-300">
              جزئیات مسابقات اخیر
            </summary>

            <div className="space-y-2 px-2 pb-2">
              {data.recent.map((m) => (
                <div key={m.matchId}
                  className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.03] p-2">
                  <div className="min-w-0">
                    <p className="break-words text-xs font-bold">
                      {m.competition}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      {m.game} · {
                        new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
                          timeZone: "Asia/Tehran",
                          dateStyle: "medium",
                        }).format(new Date(m.finalizedAt))
                      }
                    </p>
                  </div>
                  <span dir="ltr"
                    className="shrink-0 text-xs font-bold"
                    style={{ color: outcomeMeta[m.outcome].color }}>
                    {number(m.score)}–{number(m.opponentScore)}
                  </span>
                </div>
              ))}
            </div>
          </details>
        )}
      </div>
    </>
  );
}

export function PlayerCompetitiveForm({ playerId }: { playerId: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [scope, setScope] = useState<Scope>("all");
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;

    setData(null);
    setError(false);

    const timeout = setTimeout(() => controller.abort(), 12000);

    fetch("/api/v1/me/competitive-form/", {
      credentials: "include",
      cache: "no-store",
      signal: controller.signal,
      headers: { Accept: "application/json" },
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Form unavailable");

        const result = competitiveFormSchema.parse(await response.json());

        if (result.playerId !== playerId) {
          throw new Error("Invalid player scope");
        }

        if (!disposed) setData(result);
      })
      .catch(() => {
        if (!disposed) setError(true);
      })
      .finally(() => clearTimeout(timeout));

    return () => {
      disposed = true;
      controller.abort();
      clearTimeout(timeout);
    };
  }, [playerId, retry]);

  const visible = data?.playerId === playerId ? data : null;

  return (
    <section
      dir="rtl"
      data-competitive-form="true"
      className="relative isolate overflow-hidden rounded-3xl border border-orange-400/20 bg-[#120f19] p-3 text-white sm:p-6"
    >
      <div aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 -z-10 size-72 rounded-full bg-orange-600/10 blur-[80px]" />

      <div aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-300/70 to-transparent" />

      <header className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p dir="ltr"
            className="text-right text-[9px] font-black tracking-[0.16em] text-orange-300">
            TOURNOMATCH / COMPETITIVE FORM
          </p>
          <h2 className="mt-2 text-lg font-black sm:text-2xl">
            رکوردهای رقابتی
          </h2>
          <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
            عملکرد ثبت‌شده در تمام فصل‌ها
          </p>
        </div>

        <ShieldCheck className="size-5 shrink-0 text-emerald-400" />
      </header>

      <div role="group" aria-label="نوع رقابت"
        className="mb-4 grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-black/20 p-1">

        {scopes.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={scope === item.key}
            onClick={() => setScope(item.key)}
            className={
              "min-h-10 rounded-lg px-1 text-[10px] font-bold sm:text-xs " +
              (scope === item.key
                ? "bg-orange-400/15 text-orange-200"
                : "text-slate-400 hover:bg-white/5")
            }
          >
            {item.title}
          </button>
        ))}
      </div>

      {error ? (
        <div role="alert" className="py-5 text-center">
          <p className="text-xs text-slate-400">
            دریافت رکوردهای رقابتی انجام نشد.
          </p>
          <button type="button"
            onClick={() => setRetry((v) => v + 1)}
            className="mt-3 inline-flex min-h-10 items-center gap-2 text-xs font-bold text-orange-300">
            <RotateCcw className="size-3" />
            تلاش دوباره
          </button>
        </div>
      ) : !visible ? (
        <div role="status" aria-busy="true"
          className="rounded-xl bg-white/5 py-12 text-center text-xs text-slate-400 motion-safe:animate-pulse">
          در حال دریافت رکوردها...
        </div>
      ) : (
        <CompetitiveFormBody data={visible[scope]} />
      )}
    </section>
  );
}
