import { useId, type ReactNode } from "react";
import {
  competitiveTier,
  TIERS,
  type Tier,
} from "@/lib/competitive-tier";

const number = (n: number) => n.toLocaleString("fa-IR");

export function RankEmblem({
  tier,
  className = "size-24",
}: {
  tier: Tier;
  className?: string;
}) {
  const uid = useId();
  const metal = `${uid}-metal`;
  const edge = `${uid}-edge`;
  const glow = `${uid}-glow`;
  const face = `${uid}-face`;

  const i = TIERS.findIndex((t) => t.key === tier.key);
  const m = `url(#${metal})`;
  const e = `url(#${edge})`;

  return (
    <svg
      viewBox="0 0 180 190"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={metal}
          x1="20" y1="12" x2="155" y2="170"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor={tier.dark} />
          <stop offset=".15" stopColor={tier.light} />
          <stop offset=".32" stopColor={tier.metal} />
          <stop offset=".48" stopColor={tier.dark} />
          <stop offset=".65" stopColor={tier.light} />
          <stop offset=".82" stopColor={tier.metal} />
          <stop offset="1" stopColor={tier.dark} />
        </linearGradient>

        <linearGradient id={edge}
          x1="0%" y1="0%" x2="100%" y2="100%">
          <stop stopColor={tier.light} />
          <stop offset=".4" stopColor={tier.metal} />
          <stop offset=".65" stopColor={tier.dark} />
          <stop offset="1" stopColor={tier.light} />
        </linearGradient>

        <radialGradient id={glow}>
          <stop stopColor={tier.metal} stopOpacity=".32" />
          <stop offset="1" stopColor={tier.metal} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={face}
          x1="0%" y1="0%" x2="0%" y2="100%">
          <stop stopColor={tier.dark} />
          <stop offset="1" stopColor="#100c18" />
        </linearGradient>
      </defs>

      <circle cx="90" cy="94" r="89"
        fill={`url(#${glow})`} />

      {i >= 3 && (
        <g stroke={tier.dark} strokeLinejoin="round">
          <path
            d="M55 64L7 29L15 66L43 105L19 83L30 125L65 154L115 154L150 125L161 83L137 105L165 66L173 29L125 64Z"
            fill={m} strokeWidth="2"
          />

          <path
            d="M14 42L46 80L28 63L47 109L36 94L59 139M166 42L134 80L152 63L133 109L144 94L121 139"
            stroke={tier.light}
            strokeOpacity=".7"
            strokeWidth="2"
          />
        </g>
      )}

      <path
        d={i >= 4
          ? "M90 25L147 60L139 130L90 169L41 130L33 60Z"
          : "M90 32L140 56L132 125L90 161L48 125L40 56Z"}
        fill={m}
        stroke={tier.light}
        strokeWidth="1.5"
      />

      <path
        d="M90 43L130 66L124 119L90 147L56 119L50 66Z"
        fill={e}
        stroke={tier.dark}
        strokeWidth="2"
      />

      <path
        d="M90 50L120 70L115 113L90 136L65 113L60 70Z"
        fill={`url(#${face})`}
        stroke={tier.metal}
      />

      {i >= 6 && (
        <g>
          <path
            d="M52 39L40 10L69 24L90 4L111 24L140 10L128 39L90 54Z"
            fill={m}
            stroke={tier.light}
            strokeWidth="1.4"
          />

          <path
            d="M58 34L90 42L122 34"
            stroke={tier.light}
            strokeWidth="2"
          />

          <path
            d="M90 16L100 26L90 36L80 26Z"
            fill={tier.light}
          />
        </g>
      )}

      {i < 4 ? (
        <g fill={m} stroke={tier.light} strokeWidth=".6">
          {Array.from(
            { length: Math.min(i + 1, 3) },
            (_, j) => (
              <path
                key={j}
                d={`M69 ${72 + j * 15}L90 ${83 + j * 15}L111 ${72 + j * 15}V${82 + j * 15}L90 ${94 + j * 15}L69 ${82 + j * 15}Z`}
              />
            ),
          )}
        </g>
      ) : (
        <g strokeLinejoin="round">
          <path
            d="M90 60L115 86L90 125L65 86Z"
            fill={m}
            stroke={tier.light}
            strokeWidth="1.3"
          />

          <path
            d="M90 60L90 125L65 86Z"
            fill={tier.light}
            opacity=".7"
          />

          <path
            d="M65 86H115L90 125Z"
            fill={tier.dark}
            opacity=".45"
          />

          <path
            d="M90 60L82 86L90 108L98 86Z"
            fill={tier.light}
            opacity=".42"
          />
        </g>
      )}

      {i === 7 && (
        <g fill={tier.light}>
          <path d="M29 27L33 14L37 27L33 40Z" />
          <path d="M143 34L147 21L151 34L147 47Z" />
          <circle cx="18" cy="139" r="2" />
          <circle cx="160" cy="145" r="2" />
        </g>
      )}

      <path
        d="M90 169L101 179L90 188L79 179Z"
        fill={e}
        stroke={tier.light}
      />
    </svg>
  );
}

export function RatingWithTier({
  rating,
  played,
  children,
}: {
  rating: number;
  played?: number;
  children: ReactNode;
}) {
  const result = competitiveTier(rating, played);

  if (!result) return <>{children}</>;

  return (
    <span
      data-competitive-tier={result.tier.key}
      title={`${result.tier.name} · ${result.tier.fa}`}
      className="inline-flex max-w-full items-center justify-center gap-0.5 align-middle sm:gap-1"
    >
      <RankEmblem
        tier={result.tier}
        className="size-4 shrink-0 sm:size-6"
      />

      <span className="tabular-nums">{children}</span>

      <span className="sr-only">
        {" "}{result.tier.fa}
      </span>
    </span>
  );
}

function SkillCard({
  title,
  rating,
}: {
  title: string;
  rating: number | null;
}) {
  const result = competitiveTier(rating);

  if (!result) {
    return (
      <article className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 text-center">
        <p className="text-sm font-bold">{title}</p>

        <svg viewBox="0 0 80 80"
          className="mx-auto my-3 size-16"
          aria-hidden="true">
          <path
            d="M40 5L71 22L65 56L40 76L15 56L9 22Z"
            fill="#211c2c"
            stroke="#51465f"
            strokeWidth="2"
            strokeDasharray="3 4"
          />
          <path
            d="M27 37H53V57H27ZM32 37V28A8 8 0 0 1 48 28V37"
            stroke="#8c829e"
            strokeWidth="3"
            fill="none"
          />
        </svg>

        <p className="text-sm text-slate-400">
          بدون درجه
        </p>

        <p className="mt-1 text-[10px] text-slate-500">
          هنوز امتیاز رقابتی ثبت نشده است
        </p>
      </article>
    );
  }

  const { tier, next } = result;

  return (
    <article
      data-competitive-tier={tier.key}
      className="relative min-w-0 overflow-hidden rounded-2xl border p-3 sm:p-5"
      style={{
        borderColor: `${tier.metal}45`,
        background: `radial-gradient(ellipse at 30% 20%, ${tier.dark}80, #15101f 80%)`,
      }}
    >
      <p className="text-xs font-bold text-slate-300">
        {title}
      </p>

      <div className="flex items-center gap-2 sm:gap-4">
        <RankEmblem
          tier={tier}
          className="size-24 shrink-0 sm:size-32"
        />

        <div className="min-w-0 flex-1">
          <p
            className="break-words text-base font-black sm:text-2xl"
            style={{ color: tier.light }}
          >
            {tier.name}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            درجه {tier.fa}
          </p>

          <p className="mt-2 text-xl font-black tabular-nums sm:text-3xl">
            {number(result.rating)}
            <span className="ms-1 text-[10px] text-slate-400">
              Elo
            </span>
          </p>
        </div>
      </div>

      <div className="mt-3 flex justify-between gap-2 text-[10px] text-slate-400 sm:text-xs">
        <span>
          {next ? `درجه بعدی: ${next.name}` : "بالاترین درجه"}
        </span>
        <span>{number(result.percent)}٪</span>
      </div>

      <div
        dir="ltr"
        role="progressbar"
        aria-label="پیشرفت تا درجه بعدی"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={result.percent}
        className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"
      >
        <div
          className="h-full rounded-full motion-safe:transition-all"
          style={{
            width: `${result.percent}%`,
            background: `linear-gradient(90deg, ${tier.dark}, ${tier.light})`,
          }}
        />
      </div>

      <p className="mt-2 text-[10px] text-slate-400 sm:text-xs">
        {next
          ? `${number(result.remaining)} Elo تا درجه بعدی`
          : "درجه Legend کسب شده است"}
      </p>
    </article>
  );
}

export function CompetitiveRankPanel({
  tournamentRating,
  challengeRating,
}: {
  tournamentRating: number | null;
  challengeRating: number | null;
}) {
  return (
    <section
      dir="rtl"
      data-elite-rank-panel="true"
      className="rounded-3xl border border-violet-400/20 bg-[#110e19] p-3 text-white sm:p-6"
    >
      <header className="mb-4">
        <p
          dir="ltr"
          className="text-right text-[9px] font-black tracking-[0.18em] text-violet-300 sm:text-xs"
        >
          TOURNOMATCH / COMPETITIVE RANK
        </p>

        <h2 className="mt-2 text-lg font-black sm:text-2xl">
          درجه مهارت رقابتی
        </h2>

        <p className="mt-1 text-xs leading-6 text-slate-400">
          درجه امتیازات منتخب داشبورد؛ تورنمنت و چالش به‌صورت جداگانه
        </p>
      </header>

      <div className="grid gap-3 md:grid-cols-2">
        <SkillCard
          title="درجه تورنمنت"
          rating={tournamentRating}
        />

        <SkillCard
          title="درجه چالش"
          rating={challengeRating}
        />
      </div>

      <details className="mt-4 rounded-2xl border border-white/10 bg-white/[0.025]">
        <summary className="cursor-pointer p-3 text-xs font-bold text-violet-200 sm:text-sm">
          مشاهده تمام درجات مهارت
        </summary>

        <div className="grid grid-cols-4 gap-1.5 p-2 sm:gap-3 sm:p-4">
          {TIERS.map((tier, i) => (
            <article
              key={tier.key}
              className="min-w-0 rounded-xl border p-1.5 text-center sm:p-3"
              style={{
                borderColor: `${tier.metal}20`,
                background: `radial-gradient(${tier.dark}40, transparent)`,
              }}
            >
              <RankEmblem
                tier={tier}
                className="mx-auto h-16 w-full sm:h-24"
              />

              <p
                className="break-all text-[8px] font-black sm:text-xs"
                style={{ color: tier.light }}
              >
                {tier.name}
              </p>

              <p className="mt-1 text-[8px] leading-4 text-slate-400 sm:text-[10px]">
                {number(tier.min)}
                {TIERS[i + 1]
                  ? ` – ${number(TIERS[i + 1].min - 1)}`
                  : "+"}
              </p>
            </article>
          ))}
        </div>
      </details>

      <p className="mt-3 text-center text-[10px] leading-5 text-slate-500">
        درجه مهارت بر اساس Elo است و با سطح تجربه XP تفاوت دارد.
      </p>
    </section>
  );
}
