import { useEffect, useId, useState } from "react";
import { z } from "zod";
import {
  Trophy,
  ShieldCheck,
  RotateCcw,
  LockKeyhole,
  Sparkles,
  History,
  Award,
} from "lucide-react";

const count = z.number().int().nonnegative();

export const honorsSchema = z.object({
  playerId: z.string().uuid(),
  counts: z.object({
    gold: count,
    silver: count,
    bronze: count,
  }).strict(),
  total: count,
  items: z.array(z.object({
    tournamentId: z.string().uuid(),
    title: z.string(),
    game: z.string(),
    place: z.number().int().min(1).max(3),
    startsAt: z.string().datetime({ offset: true }),
  }).strict()).max(12),
}).strict().refine(
  (data) =>
    data.total === data.counts.gold +
    data.counts.silver +
    data.counts.bronze &&
    data.items.length <= data.total,
  "Invalid honors totals",
);

type Honors = z.infer<typeof honorsSchema>;
type Kind = "gold" | "silver" | "bronze";

const palette = {
  gold: {
    light: "#fff2bc",
    bright: "#f6ca70",
    metal: "#b47b25",
    dark: "#59310e",
    base: "#39250f",
    title: "قهرمانی",
    place: "مقام اول",
    en: "CHAMPION",
    digit: "01",
  },
  silver: {
    light: "#f3f8ff",
    bright: "#b5c9e6",
    metal: "#7589a6",
    dark: "#3d4c65",
    base: "#1d293b",
    title: "نایب‌قهرمانی",
    place: "مقام دوم",
    en: "RUNNER UP",
    digit: "02",
  },
  bronze: {
    light: "#ffdfbd",
    bright: "#e5aa79",
    metal: "#ae6b3f",
    dark: "#60301f",
    base: "#352016",
    title: "مقام سوم",
    place: "مقام سوم",
    en: "THIRD PLACE",
    digit: "03",
  },
};

const kinds: Kind[] = ["gold", "silver", "bronze"];

const number = (n: number) => n.toLocaleString("fa-IR");

const date = (value: string) =>
  new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(value));

function TrophyArt({
  kind,
  small = false,
}: {
  kind: Kind;
  small?: boolean;
}) {
  const uid = useId();
  const p = palette[kind];

  const metal = `${uid}-metal`;
  const edge = `${uid}-edge`;
  const glow = `${uid}-glow`;
  const base = `${uid}-base`;
  const face = `${uid}-face`;

  const m = `url(#${metal})`;
  const e = `url(#${edge})`;

  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
      className={
        small
          ? "size-14 shrink-0"
          : "mx-auto h-28 w-full max-w-[220px] sm:h-44"
      }
    >
      <defs>
        <linearGradient id={metal} x1="30" y1="20" x2="185" y2="190"
          gradientUnits="userSpaceOnUse">
          <stop stopColor={p.dark} />
          <stop offset=".13" stopColor={p.bright} />
          <stop offset=".26" stopColor={p.light} />
          <stop offset=".39" stopColor={p.metal} />
          <stop offset=".54" stopColor={p.dark} />
          <stop offset=".68" stopColor={p.bright} />
          <stop offset=".79" stopColor={p.light} />
          <stop offset="1" stopColor={p.metal} />
        </linearGradient>

        <linearGradient id={edge} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop stopColor={p.light} />
          <stop offset=".3" stopColor={p.metal} />
          <stop offset=".55" stopColor={p.dark} />
          <stop offset=".8" stopColor={p.bright} />
          <stop offset="1" stopColor={p.dark} />
        </linearGradient>

        <linearGradient id={face} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop stopColor={p.dark} />
          <stop offset=".22" stopColor={p.metal} />
          <stop offset=".48" stopColor={p.bright} />
          <stop offset=".58" stopColor={p.light} />
          <stop offset=".8" stopColor={p.metal} />
          <stop offset="1" stopColor={p.dark} />
        </linearGradient>

        <radialGradient id={glow}>
          <stop stopColor={p.bright} stopOpacity=".25" />
          <stop offset="1" stopColor={p.bright} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={base} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop stopColor="#38313e" />
          <stop offset=".3" stopColor="#1c1824" />
          <stop offset="1" stopColor="#09080e" />
        </linearGradient>
      </defs>

      <circle cx="110" cy="99" r="104" fill={`url(#${glow})`} />

      <circle cx="110" cy="101" r="83"
        stroke={p.bright} strokeOpacity=".13" />

      <circle cx="110" cy="101" r="92"
        stroke={p.bright} strokeOpacity=".12"
        strokeDasharray="1 9" />

      {!small && (
        <g opacity=".6">
          {Array.from({ length: 7 }, (_, i) => {
            const angle = 24 + i * 10;
            return (
              <g key={i}>
                <ellipse cx="110" cy="19" rx="3" ry="8"
                  transform={`rotate(${-angle} 110 102) rotate(-35 110 19)`}
                  fill={m} />
                <ellipse cx="110" cy="19" rx="3" ry="8"
                  transform={`rotate(${angle} 110 102) rotate(35 110 19)`}
                  fill={m} />
              </g>
            );
          })}
        </g>
      )}

      <ellipse cx="110" cy="193" rx="78" ry="16"
        fill="#000" opacity=".45" />

      <ellipse cx="110" cy="190" rx="72" ry="12"
        fill={`url(#${glow})`}
        stroke={p.bright} strokeOpacity=".18" />

      {kind === "gold" ? (
        <g strokeLinejoin="round">
          <path d="M66 54H37V70C37 101 60 112 77 107M154 54H183V70C183 101 160 112 143 107"
            stroke={p.dark} strokeWidth="13" />

          <path d="M66 54H37V70C37 101 60 112 77 107M154 54H183V70C183 101 160 112 143 107"
            stroke={m} strokeWidth="8" />

          <path d="M61 42H159L151 84C146 111 132 131 110 137C88 131 74 111 69 84Z"
            fill={`url(#${face})`}
            stroke={p.dark} strokeWidth="2" />

          <path d="M61 42H159L153 51H67Z"
            fill={p.light} />

          <path d="M70 56L80 96L94 119L78 91Z"
            fill={p.light} opacity=".35" />

          <path d="M150 56L138 96L126 121L142 98Z"
            fill={p.dark} opacity=".65" />

          <path d="M82 61L110 52L138 61L131 97L110 113L89 97Z"
            fill={p.dark} fillOpacity=".42"
            stroke={p.light} strokeOpacity=".4" />

          <path d="M110 65L117 80L134 82L122 94L125 111L110 103L95 111L98 94L86 82L103 80Z"
            fill={m} stroke={p.light} strokeWidth=".8" />

          <path d="M102 132H118L122 157H98Z"
            fill={m} stroke={p.dark} />

          <path d="M88 156H132L143 168H77Z"
            fill={e} stroke={p.bright} strokeOpacity=".5" />

          <path d="M74 169H146L154 187H66Z"
            fill={`url(#${base})`} stroke={p.dark} />

          <path d="M88 174H132V184H88Z"
            fill={m} />

          <text x="110" y="181" textAnchor="middle"
            fontSize="6" fontWeight="900" fill={p.dark}>
            CHAMPION
          </text>
        </g>
      ) : (
        <g>
          <path d="M65 20H97L130 98H101Z"
            fill={p.dark} stroke={p.metal} />

          <path d="M123 20H155L119 98H90Z"
            fill={p.metal} stroke={p.bright} />

          <path d="M73 22L103 91M145 22L114 91"
            stroke={p.light} strokeOpacity=".4" strokeWidth="3" />

          <path d="M96 80H124V104H96Z"
            fill={m} stroke={p.dark} />

          <path d="M110 87L130 94L150 96L158 115L171 131L161 150L157 170L137 178L120 190L100 184L80 183L71 164L58 148L66 128L70 108L90 99Z"
            fill={e} stroke={p.dark} strokeWidth="2" />

          <circle cx="110" cy="139" r="47"
            fill={m} stroke={p.light} strokeOpacity=".7" />

          <circle cx="110" cy="139" r="39"
            fill={p.dark} fillOpacity=".5"
            stroke={p.bright} strokeWidth="1.5" />

          <circle cx="110" cy="139" r="35"
            stroke={p.light} strokeOpacity=".35"
            strokeDasharray="2 4" />

          <text x="110" y="154" textAnchor="middle"
            fontSize="45" fontWeight="900"
            fontFamily="system-ui, sans-serif"
            fill={p.light} stroke={p.dark} strokeWidth=".7">
            {kind === "silver" ? "2" : "3"}
          </text>

          <path d="M89 164H131" stroke={p.bright} strokeWidth="1.5" />
        </g>
      )}

      {!small && (
        <g fill={p.light}>
          <path d="M36 116L39 108L42 116L39 124Z" opacity=".7" />
          <path d="M180 31L183 23L186 31L183 39Z" opacity=".9" />
          <path d="M191 141L193 136L195 141L193 146Z" opacity=".5" />
          <circle cx="51" cy="32" r="1.4" opacity=".7" />
        </g>
      )}
    </svg>
  );
}

export function HonorsRoom({ data }: { data: Honors }) {
  return (
    <>
      <div className="relative grid grid-cols-3 gap-1.5 sm:gap-4">
        {kinds.map((kind) => {
          const p = palette[kind];
          const value = data.counts[kind];
          const earned = value > 0;

          return (
            <article
              key={kind}
              data-earned={earned ? "true" : "false"}
              className="group relative isolate min-w-0 overflow-hidden rounded-xl border px-1 pb-3 pt-2 text-center motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:-translate-y-1 sm:rounded-2xl sm:px-4 sm:pb-5"
              style={{
                borderColor: `${p.bright}${earned ? "65" : "20"}`,
                background: `radial-gradient(ellipse at 50% 30%, ${p.base}, #14111b 78%)`,
                boxShadow: earned
                  ? `inset 0 0 30px ${p.bright}08, 0 12px 30px #00000025`
                  : undefined,
              }}
            >
              <div aria-hidden="true"
                className="absolute inset-x-3 top-0 h-px"
                style={{
                  background: `linear-gradient(90deg, transparent, ${p.bright}, transparent)`,
                }} />

              <div className="relative flex items-center justify-between gap-1 px-1">
                <span className="font-mono text-[8px] font-bold sm:text-xs"
                  style={{ color: p.bright }}>
                  {p.digit}
                </span>

                {earned ? (
                  <Sparkles className="size-3 text-amber-200 sm:size-4" />
                ) : (
                  <LockKeyhole className="size-3 text-slate-500 sm:size-4" />
                )}
              </div>

              <div className={
                earned
                  ? "relative drop-shadow-[0_6px_18px_rgba(245,190,100,0.12)]"
                  : "relative opacity-40 saturate-50"
              }>
                <TrophyArt kind={kind} />
              </div>

              <div aria-hidden="true"
                className="mx-auto -mt-2 mb-2 h-1 w-3/4 rounded-full"
                style={{
                  background: `linear-gradient(90deg, transparent, ${p.bright}65, transparent)`,
                }} />

              <p dir="ltr"
                className="font-mono text-[7px] font-black tracking-wide sm:text-[10px]"
                style={{ color: p.bright }}>
                {p.en}
              </p>

              <p className="mt-1 text-2xl font-black tabular-nums sm:text-4xl"
                style={{ color: p.light }}>
                {number(value)}
              </p>

              <p className="mt-1 break-words text-[10px] font-bold sm:text-sm">
                {p.title}
              </p>

              <p className="mt-2 text-[9px] text-slate-400 sm:text-[10px]">
                {earned ? "کسب شده" : "هنوز کسب نشده"}
              </p>
            </article>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-emerald-400/10 bg-emerald-400/[0.035] px-3 py-2.5">
        <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-300 sm:text-xs">
          <ShieldCheck className="size-4 shrink-0" />
          افتخارات تأییدشده
        </span>
        <span className="text-xs font-black text-white">
          {number(data.total)} مقام رسمی
        </span>
      </div>

      <div className="mt-6 border-t border-white/10 pt-4">
        <div className="flex items-center gap-2">
          <History className="size-4 text-violet-300" />
          <h3 className="text-sm font-black sm:text-lg">
            تاریخچه افتخارات
          </h3>
        </div>

        {data.items.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center">
            <Award className="mx-auto mb-3 size-8 text-slate-500" />
            <p className="text-sm font-bold text-slate-300">
              هنوز مقامی کسب نشده است
            </p>
            <p className="mt-2 text-xs leading-6 text-slate-400">
              با کسب مقام در مسابقات رسمی، تالار افتخارات خود را کامل کن.
            </p>
          </div>
        ) : (
          <div className="mt-3 space-y-2">
            {data.items.map((item) => {
              const kind = kinds[item.place - 1];
              const p = palette[kind];

              return (
                <article
                  key={`${item.tournamentId}:${item.place}`}
                  className="relative flex min-w-0 items-center gap-2 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] p-2 sm:gap-4 sm:p-3"
                >
                  <span aria-hidden="true"
                    className="absolute inset-y-3 start-0 w-0.5 rounded-full"
                    style={{ backgroundColor: p.bright }} />

                  <div className="shrink-0 rounded-xl"
                    style={{ background: `radial-gradient(${p.base}, transparent)` }}>
                    <TrophyArt kind={kind} small />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="break-words text-xs font-black leading-5 sm:text-sm">
                      {item.title}
                    </p>
                    <p className="mt-1 text-[10px] leading-5 text-slate-400">
                      {item.game} · {date(item.startsAt)}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-lg border px-2 py-1 text-[9px] font-bold sm:text-xs"
                    style={{
                      color: p.light,
                      backgroundColor: `${p.bright}10`,
                      borderColor: `${p.bright}30`,
                    }}>
                    {p.place}
                  </span>
                </article>
              );
            })}
          </div>
        )}

        {data.total > data.items.length && (
          <p className="mt-3 text-center text-xs text-slate-400">
            نمایش ۱۲ افتخار اخیر
          </p>
        )}
      </div>
    </>
  );
}

export function PlayerHonors({ playerId }: { playerId: string }) {
  const [data, setData] = useState<Honors | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;

    setData(null);
    setFailed(false);

    const timeout = setTimeout(() => controller.abort(), 12000);

    fetch("/api/v1/me/honors/", {
      credentials: "include",
      cache: "no-store",
      signal: controller.signal,
      headers: { Accept: "application/json" },
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Honors unavailable");

        const result = honorsSchema.parse(await response.json());

        if (result.playerId !== playerId) {
          throw new Error("Invalid player scope");
        }

        if (!disposed) setData(result);
      })
      .catch(() => {
        if (!disposed) setFailed(true);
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
      data-player-honors="true"
      data-honors-premium="true"
      data-honors-elite="true"
      className="relative isolate overflow-hidden rounded-3xl border border-violet-400/20 bg-[#110e19] p-3 text-white shadow-[0_20px_70px_rgba(0,0,0,.24)] sm:p-6"
    >
      <div aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(#a78bfa10 1px, transparent 1px), linear-gradient(90deg, #a78bfa10 1px, transparent 1px)",
          backgroundSize: "30px 30px",
          maskImage: "linear-gradient(#000, transparent 80%)",
        }} />

      <div aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/70 to-transparent" />

      <div aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 -z-10 size-64 rounded-full bg-violet-600/10 blur-[80px]" />

      <header className="relative mb-5 flex items-center justify-between gap-3 sm:mb-7">
        <div className="min-w-0">
          <p dir="ltr"
            className="text-right text-[9px] font-black tracking-[0.18em] text-violet-300 sm:text-[11px]">
            TOURNOMATCH / HALL OF FAME
          </p>

          <h2 className="mt-2 text-xl font-black tracking-tight sm:text-3xl">
            تالار افتخارات
          </h2>

          <p className="mt-1 text-[10px] leading-5 text-slate-400 sm:text-xs">
            هر پیروزی، بخشی از تاریخ توست.
          </p>
        </div>

        <div className="grid size-12 shrink-0 place-items-center rounded-2xl border border-amber-300/20 bg-gradient-to-br from-amber-300/15 to-transparent sm:size-16">
          <Trophy className="size-6 text-amber-300 sm:size-8" />
        </div>
      </header>

      {failed ? (
        <div role="alert"
          className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
          <p className="text-xs text-slate-400">
            دریافت افتخارات امکان‌پذیر نبود.
          </p>

          <button type="button"
            onClick={() => setRetry((v) => v + 1)}
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-violet-400/30 px-4 text-xs font-bold text-violet-300">
            <RotateCcw className="size-3" />
            تلاش دوباره
          </button>
        </div>
      ) : !visible ? (
        <div role="status" aria-busy="true">
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((item) => (
              <div key={item}
                className="h-48 rounded-2xl border border-white/5 bg-white/5 motion-safe:animate-pulse sm:h-64" />
            ))}
          </div>
          <p className="mt-3 text-center text-xs text-slate-400">
            در حال دریافت افتخارات...
          </p>
        </div>
      ) : (
        <HonorsRoom data={visible} />
      )}
    </section>
  );
}
