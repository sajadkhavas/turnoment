import { useEffect, useState, useId } from "react";
import {
  Zap,
  Trophy,
  Gamepad2,
  Swords,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import { z } from "zod";

const count = z.number().int().nonnegative();

const progressionSchema = z.object({
  playerId: z.string().uuid(),
  policyVersion: z.literal(1),
  xp: count,
  level: z.number().int().positive(),
  levelStartXp: count,
  nextLevelXp: count,
  progressPercent: count.max(99),
  remainingXp: z.number().int().positive(),
  breakdown: z.object({
    matches: count,
    wins: count,
    challenges: count,
    honors: count,
  }).strict(),
}).strict().refine(
  (p) =>
    p.xp === Object.values(p.breakdown).reduce((a, b) => a + b, 0) &&
    p.levelStartXp <= p.xp &&
    p.xp < p.nextLevelXp &&
    p.remainingXp === p.nextLevelXp - p.xp &&
    p.levelStartXp === 50 * p.level * (p.level - 1) &&
    p.nextLevelXp === 50 * p.level * (p.level + 1) &&
    p.progressPercent === Math.floor(
      100 * (p.xp - p.levelStartXp) /
      (p.nextLevelXp - p.levelStartXp)
    ),
  "Invalid XP projection",
);

type Progression = z.infer<typeof progressionSchema>;

const number = (value: number) => value.toLocaleString("fa-IR");

function LevelEmblem({ level }: { level: number }) {
  const id = useId();
  const metal = `${id}-metal`;
  const glow = `${id}-glow`;

  return (
    <svg
      viewBox="0 0 160 160"
      className="h-28 w-28 shrink-0 sm:h-40 sm:w-40"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={metal} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop stopColor="#f3e8ff" />
          <stop offset=".25" stopColor="#a78bfa" />
          <stop offset=".65" stopColor="#4c1d95" />
          <stop offset="1" stopColor="#ddd6fe" />
        </linearGradient>

        <radialGradient id={glow}>
          <stop stopColor="#8b5cf6" stopOpacity=".4" />
          <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="80" cy="80" r="79" fill={`url(#${glow})`} />

      <path
        d="M80 9L141 44V116L80 151L19 116V44Z"
        fill="#211332"
        stroke={`url(#${metal})`}
        strokeWidth="3"
      />

      <path
        d="M80 21L129 50V110L80 139L31 110V50Z"
        fill="#150e24"
        stroke="#7051a6"
      />

      <path
        d="M24 64L4 57L13 80L4 103L24 96M136 64L156 57L147 80L156 103L136 96"
        fill={`url(#${metal})`}
      />

      <path
        d="M80 33L94 40L80 47L66 40Z"
        fill={`url(#${metal})`}
      />

      <text
        x="80"
        y="95"
        textAnchor="middle"
        fontSize={level >= 1000 ? "30" : "46"}
        fontWeight="900"
        fill="#ede9fe"
      >
        {level}
      </text>

      <text
        x="80"
        y="115"
        textAnchor="middle"
        fontSize="10"
        fontWeight="800"
        letterSpacing="3"
        fill="#c4b5fd"
      >
        LEVEL
      </text>

      <path
        d="M58 127H102"
        stroke="#a78bfa"
        strokeOpacity=".6"
      />
    </svg>
  );
}

const sources = [
  {
    key: "matches" as const,
    title: "مسابقات",
    icon: Gamepad2,
    tone: "text-cyan-300",
  },
  {
    key: "wins" as const,
    title: "پیروزی‌ها",
    icon: Zap,
    tone: "text-violet-300",
  },
  {
    key: "challenges" as const,
    title: "چالش‌ها",
    icon: Swords,
    tone: "text-emerald-300",
  },
  {
    key: "honors" as const,
    title: "افتخارات",
    icon: Trophy,
    tone: "text-amber-300",
  },
];

export function PlayerProgression({
  playerId,
}: {
  playerId: string;
}) {
  const [data, setData] = useState<Progression | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;

    setData(null);
    setError(false);

    const timeout = setTimeout(() => controller.abort(), 12000);

    fetch("/api/v1/me/progression/", {
      credentials: "include",
      cache: "no-store",
      signal: controller.signal,
      headers: { Accept: "application/json" },
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("XP unavailable");

        const result = progressionSchema.parse(await response.json());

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
      data-player-progression="true"
      className="relative isolate overflow-hidden rounded-3xl border border-violet-400/20 bg-[#110e19] p-3 text-white shadow-[0_15px_60px_rgba(0,0,0,0.2)] sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-300/70 to-transparent"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-violet-600/10 blur-[80px]"
      />

      <header className="relative mb-4 flex items-center justify-between gap-2">
        <div>
          <p
            dir="ltr"
            className="text-right text-[9px] font-black tracking-[0.16em] text-violet-300 sm:text-[11px]"
          >
            PLAYER PROGRESSION
          </p>
          <h2 className="mt-1 text-base font-black sm:text-xl">
            مسیر پیشرفت
          </h2>
        </div>

        <ShieldCheck className="size-5 shrink-0 text-emerald-400" />
      </header>

      {error ? (
        <div role="alert" className="rounded-xl border border-white/10 p-4 text-center">
          <p className="text-xs text-slate-400">
            دریافت امتیاز تجربه انجام نشد.
          </p>
          <button
            type="button"
            onClick={() => setRetry((v) => v + 1)}
            className="mt-3 inline-flex min-h-10 items-center gap-2 text-xs font-bold text-violet-300"
          >
            <RotateCcw className="size-3" />
            تلاش دوباره
          </button>
        </div>
      ) : !visible ? (
        <div
          role="status"
          aria-busy="true"
          className="rounded-2xl bg-white/5 py-12 text-center text-xs text-slate-400 motion-safe:animate-pulse"
        >
          در حال دریافت تجربه رقابتی...
        </div>
      ) : (
        <>
          <div className="relative flex items-center gap-2 sm:gap-6">
            <LevelEmblem level={visible.level} />

            <div className="min-w-0 flex-1">
              <p className="text-[10px] text-slate-400 sm:text-xs">
                سطح فعلی بازیکن
              </p>

              <p className="mt-1 text-2xl font-black sm:text-4xl">
                سطح {number(visible.level)}
              </p>

              <p className="mt-1 font-mono-num text-sm font-bold text-violet-300 sm:text-lg">
                {number(visible.xp)} XP
              </p>

              <div className="mt-4 flex justify-between gap-2 text-[10px] font-bold text-slate-300 sm:text-xs">
                <span>سطح {number(visible.level + 1)}</span>
                <span>{number(visible.progressPercent)}٪</span>
              </div>

              <div
                dir="ltr"
                role="progressbar"
                aria-label="پیشرفت تا سطح بعدی"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={visible.progressPercent}
                className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-600 via-violet-400 to-cyan-300 motion-safe:transition-all motion-safe:duration-700"
                  style={{ width: `${visible.progressPercent}%` }}
                />
              </div>

              <p className="mt-2 text-[10px] text-slate-400 sm:text-xs">
                {number(visible.remainingXp)} XP تا سطح بعد
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-4 gap-1.5 border-t border-white/10 pt-4 sm:gap-3">
            {sources.map((source) => {
              const Icon = source.icon;

              return (
                <div
                  key={source.key}
                  className="min-w-0 rounded-xl border border-white/5 bg-white/[0.035] p-2 text-center sm:p-4"
                >
                  <Icon className={`mx-auto size-4 sm:size-5 ${source.tone}`} />

                  <p className={`mt-2 text-sm font-black tabular-nums sm:text-xl ${source.tone}`}>
                    {number(visible.breakdown[source.key])}
                  </p>

                  <p className="mt-1 break-words text-[9px] text-slate-400 sm:text-xs">
                    {source.title}
                  </p>
                </div>
              );
            })}
          </div>

          <p className="mt-3 text-center text-[10px] leading-5 text-slate-500">
            XP از فعالیت‌های رقابتی رسمی محاسبه می‌شود و مستقل از Elo است.
          </p>
        </>
      )}
    </section>
  );
}
