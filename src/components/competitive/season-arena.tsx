import { useEffect, useId, useState } from "react";
import {
  Archive,
  CalendarDays,
  ChevronLeft,
  Clock3,
  Crown,
  ShieldCheck,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { z } from "zod";

const timestamp = z.string().datetime({ offset: true });
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const seasonSchema = z.object({
  slug,
  label: z.string().min(1),
  number: z.number().int().positive(),
  startsAt: timestamp,
  endsAt: timestamp,
  defaultGame: slug.nullable(),
}).strict().refine(
  (v) => Date.parse(v.endsAt) > Date.parse(v.startsAt),
);

export const seasonOverviewSchema = z.object({
  serverNow: timestamp,
  current: seasonSchema.nullable(),
  next: seasonSchema.nullable(),
  archive: z.array(seasonSchema).max(12),
}).strict();

type Season = z.infer<typeof seasonSchema>;
type Overview = z.infer<typeof seasonOverviewSchema>;

const number = (n: number) => n.toLocaleString("fa-IR");

const date = (value: string) =>
  new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(value));

function rankingUrl(season: Season) {
  const params = new URLSearchParams({
    season: season.slug,
    type: "tournament",
  });

  if (season.defaultGame) {
    params.set("game", season.defaultGame);
  }

  return `/ranking?${params}`;
}

export function seasonClock(startsAt: number, endsAt: number, now: number) {
  const seconds = Math.max(0, Math.ceil((endsAt - now) / 1000));

  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
    progress: Math.max(0, Math.min(
      100,
      Math.floor(100 * (now - startsAt) / (endsAt - startsAt)),
    )),
    ended: now >= endsAt,
  };
}

function SeasonCrest({ index }: { index: number }) {
  const uid = useId();
  const metal = `${uid}-metal`;
  const edge = `${uid}-edge`;
  const aura = `${uid}-aura`;
  const jewel = `${uid}-jewel`;

  const m = `url(#${metal})`;
  const e = `url(#${edge})`;

  return (
    <svg viewBox="0 0 280 300"
      aria-hidden="true"
      className="relative mx-auto h-32 w-32 shrink-0 drop-shadow-[0_12px_30px_rgba(115,70,230,0.22)] sm:h-52 sm:w-52">
      <defs>
        <linearGradient id={metal} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop stopColor="#39205f" />
          <stop offset=".15" stopColor="#f4e3ff" />
          <stop offset=".3" stopColor="#a889f5" />
          <stop offset=".47" stopColor="#452779" />
          <stop offset=".65" stopColor="#e7d4ff" />
          <stop offset=".8" stopColor="#9b74e8" />
          <stop offset="1" stopColor="#291747" />
        </linearGradient>

        <linearGradient id={edge} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop stopColor="#eadaff" />
          <stop offset=".5" stopColor="#6d469d" />
          <stop offset="1" stopColor="#32204f" />
        </linearGradient>

        <radialGradient id={aura}>
          <stop stopColor="#9b6aff" stopOpacity=".35" />
          <stop offset="1" stopColor="#9b6aff" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={jewel} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop stopColor="#c9fcff" />
          <stop offset=".4" stopColor="#b88fff" />
          <stop offset="1" stopColor="#6540af" />
        </linearGradient>
      </defs>

      <circle cx="140" cy="150" r="139" fill={`url(#${aura})`} />

      <circle cx="140" cy="150" r="112"
        stroke="#a78bfa" strokeOpacity=".2" fill="none" />

      <circle cx="140" cy="150" r="122"
        stroke="#a78bfa" strokeOpacity=".2"
        strokeDasharray="2 8" fill="none" />

      <g strokeLinejoin="round">
        <path
          d="M83 96L8 38L17 91L65 148L27 113L44 182L101 235H179L236 182L253 113L215 148L263 91L272 38L197 96Z"
          fill={m} stroke="#39205f" strokeWidth="2" />

        <path
          d="M19 54L66 112L40 90L75 158L52 137L94 211M261 54L214 112L240 90L205 158L228 137L186 211"
          stroke="#ede2ff" strokeOpacity=".65"
          strokeWidth="2" fill="none" />

        <path
          d="M140 32L225 79L212 195L140 267L68 195L55 79Z"
          fill={m} stroke="#e8d8ff" strokeWidth="1.8" />

        <path
          d="M140 47L209 88L199 184L140 247L81 184L71 88Z"
          fill={e} stroke="#3b285b" strokeWidth="2" />

        <path
          d="M140 61L195 96L186 176L140 228L94 176L85 96Z"
          fill="#161025" stroke="#b09be6" strokeWidth="1.5" />

        <path
          d="M85 62L69 15L111 36L140 3L169 36L211 15L195 62L140 85Z"
          fill={m} stroke="#e1cfff" strokeWidth="1.5" />

        <path
          d="M140 24L154 40L140 57L126 40Z"
          fill={`url(#${jewel})`} stroke="#e5d6ff" />

        <path
          d="M104 105L140 87L176 105L140 119Z"
          fill={m} opacity=".7" />

        <text
          x="140"
          y="174"
          textAnchor="middle"
          fontWeight="900"
          fontSize={index >= 100 ? "45" : "66"}
          fill="#f1e7ff"
        >
          {String(index).padStart(2, "0")}
        </text>

        <text x="140" y="197"
          textAnchor="middle"
          fontSize="10" fontWeight="900"
          letterSpacing="4" fill="#c4b5fd">
          SEASON
        </text>

        <path
          d="M115 212H165"
          stroke="#ab8bfa"
          strokeWidth="2" />

        <path
          d="M140 263L156 279L140 295L124 279Z"
          fill={`url(#${jewel})`} stroke="#d7c6ff" />
      </g>

      <g fill="#e9ddff">
        <path d="M27 29L31 16L35 29L31 42Z" />
        <path d="M249 208L253 194L257 208L253 222Z" />
        <path d="M236 17L239 8L242 17L239 26Z" />
        <circle cx="23" cy="185" r="2" />
      </g>
    </svg>
  );
}

function Countdown({ season, now }: { season: Season; now: number }) {
  const clock = seasonClock(
    Date.parse(season.startsAt),
    Date.parse(season.endsAt),
    now,
  );

  const parts = [
    { label: "روز", value: clock.days },
    { label: "ساعت", value: clock.hours },
    { label: "دقیقه", value: clock.minutes },
    { label: "ثانیه", value: clock.seconds },
  ];

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-bold text-violet-200">
          <Clock3 className="size-4" />
          {clock.ended ? "فصل پایان یافته" : "زمان باقی‌مانده"}
        </p>

        <p className="text-[10px] text-slate-400 sm:text-xs">
          {date(season.endsAt)}
        </p>
      </div>

      <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
        {parts.map((part) => (
          <div
            key={part.label}
            className="relative overflow-hidden rounded-xl border border-violet-300/15 bg-[#20172e] py-3 text-center sm:rounded-2xl sm:py-4"
          >
            <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-300/60 to-transparent" />

            <p className="text-xl font-black tabular-nums text-violet-100 sm:text-3xl">
              {String(part.value).padStart(2, "0").replace(
                /[0-9]/g, (n) => "۰۱۲۳۴۵۶۷۸۹"[Number(n)]
              )}
            </p>

            <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
              {part.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-between text-[10px] text-slate-400 sm:text-xs">
        <span>پیشرفت زمانی فصل</span>
        <span className="text-violet-200">
          {number(clock.progress)}٪
        </span>
      </div>

      <div
        dir="ltr"
        role="progressbar"
        aria-label="پیشرفت زمانی فصل"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clock.progress}
        className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"
      >
        <div className="h-full rounded-full bg-gradient-to-r from-violet-700 via-violet-400 to-cyan-200"
          style={{ width: `${clock.progress}%` }} />
      </div>
    </div>
  );
}

export function SeasonArena({ home = false }: { home?: boolean }) {
  const [data, setData] = useState<Overview | null>(null);
  const [now, setNow] = useState(0);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let disposed = false;
    let active: AbortController | null = null;
    let offset = 0;

    async function refresh() {
      if (active) return;

      const controller = new AbortController();
      active = controller;

      const timeout = setTimeout(
        () => controller.abort(), 12000,
      );

      try {
        const response = await fetch(
          "/api/v1/competitive-seasons/",
          {
            credentials: "omit",
            cache: "no-store",
            signal: controller.signal,
          },
        );

        if (!response.ok) throw new Error();

        const result = seasonOverviewSchema.parse(
          await response.json(),
        );

        if (!disposed) {
          offset = Date.parse(result.serverNow) - Date.now();
          setNow(Date.now() + offset);
          setData(result);
          setError(false);
        }
      } catch {
        if (!disposed) setError(true);
      } finally {
        clearTimeout(timeout);
        active = null;
      }
    }

    void refresh();

    const tick = setInterval(
      () => setNow(Date.now() + offset),
      1000,
    );

    const poll = setInterval(
      () => void refresh(),
      30000,
    );

    return () => {
      disposed = true;
      active?.abort();
      clearInterval(tick);
      clearInterval(poll);
    };
  }, [retry]);

  const current = data?.current ?? null;
  const expired = current && now >= Date.parse(current.endsAt);

  return (
    <div className={home ? "mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 sm:py-8" : ""}>
      <section
        dir="rtl"
        data-season-arena="elite"
        className="relative isolate overflow-hidden rounded-3xl border border-violet-400/25 bg-[#110d1c] p-3 text-white shadow-[0_20px_70px_rgba(0,0,0,.2)] sm:p-7"
      >
        <div aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse at 75% 20%, #5b2ca738, transparent 55%), radial-gradient(ellipse at 10% 100%, #176f8d20, transparent 50%)",
          }} />

        <div aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(#a78bfa20 1px, transparent 1px), linear-gradient(90deg, #a78bfa20 1px, transparent 1px)",
            backgroundSize: "32px 32px",
            maskImage: "linear-gradient(#000, transparent 95%)",
          }} />

        <div aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-200 to-transparent" />

        <header className="mb-4 flex items-center justify-between gap-2">
          <p dir="ltr" className="text-[9px] font-black tracking-[0.16em] text-violet-300 sm:text-xs">
            TOURNOMATCH / SEASON ARENA
          </p>

          {current && !expired && (
            <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-1 text-[10px] font-bold text-emerald-300">
              <span className="size-1.5 rounded-full bg-emerald-300" />
              فصل فعال
            </span>
          )}
        </header>

        {!data ? (
          <div role={error ? "alert" : "status"}
            className="rounded-2xl bg-white/5 py-10 text-center text-xs text-slate-400">
            {error ? "دریافت اطلاعات فصل انجام نشد." : "در حال دریافت فصل رقابتی..."}

            {error && (
              <button type="button"
                onClick={() => setRetry((v) => v + 1)}
                className="mx-auto mt-3 flex min-h-11 items-center gap-2 text-violet-300">
                <RotateCcw className="size-3" />
                تلاش دوباره
              </button>
            )}
          </div>
        ) : current ? (
          <>
            <div className="grid items-center gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="flex items-center gap-2 sm:gap-5">
                <SeasonCrest index={current.number} />

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold text-violet-300 sm:text-xs">
                    فصل رقابتی {number(current.number)}
                  </p>

                  <h2 className="mt-2 text-xl font-black leading-snug sm:text-3xl">
                    {current.label}
                  </h2>

                  <p className="mt-2 text-[10px] leading-5 text-slate-400 sm:text-xs">
                    برای رسیدن به بالاترین جایگاه رقابت کن.
                  </p>

                  <a
                    href={rankingUrl(current)}
                    className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl border border-violet-300/25 bg-violet-400/15 px-3 text-xs font-bold text-violet-100 transition-colors hover:bg-violet-400/25"
                  >
                    <Crown className="size-4 shrink-0" />
                    جدول فصل
                    <ChevronLeft className="size-3" />
                  </a>
                </div>
              </div>

              <Countdown season={current} now={now} />
            </div>

            {expired && (
              <p role="status" className="mt-3 text-xs text-amber-300">
                در انتظار فعال شدن فصل بعد.
              </p>
            )}
          </>
        ) : (
          <p className="rounded-xl bg-white/5 p-4 text-sm text-slate-300">
            در حال حاضر فصل رقابتی فعالی وجود ندارد.
          </p>
        )}

        {data?.next && (
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-cyan-300/10 bg-cyan-300/[0.035] p-3">
            <CalendarDays className="size-5 shrink-0 text-cyan-300" />

            <div className="min-w-0 flex-1">
              <p className="text-xs font-black text-cyan-200">
                فصل بعد: {data.next.label}
              </p>

              <p className="mt-1 text-[10px] text-slate-400">
                شروع: {date(data.next.startsAt)}
              </p>
            </div>

            <Sparkles className="size-4 shrink-0 text-cyan-300" />
          </div>
        )}

        {data && (
          <details className="mt-3 rounded-xl border border-white/10 bg-white/[0.025]">
            <summary className="cursor-pointer p-3 text-xs font-bold text-violet-200 sm:text-sm">
              <Archive className="me-2 inline size-4" />
              آرشیو فصل‌های رقابتی
            </summary>

            <div className="space-y-2 px-3 pb-3">
              {data.archive.length === 0 ? (
                <p className="py-2 text-center text-xs text-slate-400">
                  هنوز فصل پایان‌یافته‌ای وجود ندارد.
                </p>
              ) : (
                data.archive.map((season) => (
                  <a
                    key={season.slug}
                    href={rankingUrl(season)}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3 hover:bg-white/[0.06]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold">
                        {season.label}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-400">
                        پایان: {date(season.endsAt)}
                      </p>
                    </div>

                    <ChevronLeft className="size-4 shrink-0 text-violet-300" />
                  </a>
                ))
              )}
            </div>
          </details>
        )}

        {data && error && (
          <p className="mt-3 text-[10px] text-amber-300">
            ارتباط موقتاً قطع شده؛ در حال تلاش برای دریافت وضعیت جدید.
          </p>
        )}

        <p className="mt-4 flex items-center justify-center gap-1.5 text-[10px] leading-5 text-slate-400">
          <ShieldCheck className="size-3.5 shrink-0 text-emerald-400" />
          سوابق رقابتی، XP و افتخارات با تغییر فصل محفوظ می‌مانند.
        </p>
      </section>
    </div>
  );
}
