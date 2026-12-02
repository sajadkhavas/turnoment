import { useEffect, useState } from "react";
import { Activity, RefreshCw, TrendingUp } from "lucide-react";
import { z } from "zod";
import { formatNumber } from "@/lib/format";

const seriesSchema = z.object({
  username: z.string(),
  gamerTag: z.string(),
  rank: z.number().int().positive(),
  rating: z.number().int().nonnegative(),
  history: z.array(z.number().int().nonnegative()).min(2).max(13),
}).strict();

const responseSchema = z.object({
  game: z.string(),
  season: z.string(),
  series: z.array(seriesSchema).max(3),
}).strict();

type EloSeries = z.infer<typeof seriesSchema>;

const COLORS = ["#a78bfa", "#22d3ee", "#f59e0b"];

export function HomeEloChart({
  game,
  season,
}: {
  game: string;
  season: string;
}) {
  const [series, setSeries] = useState<EloSeries[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(
      () => controller.abort(),
      8000,
    );
    let disposed = false;

    setLoading(true);
    setFailed(false);
    setSeries([]);
    setSelected(null);

    const query = new URLSearchParams({
      game,
      season,
      type: "tournament",
    });

    fetch(`/api/v1/rankings/elo-history/?${query}`, {
      signal: controller.signal,
      credentials: "omit",
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
      .then(async (response) => {
        if (!response.ok)
          throw new Error("ELO_HISTORY_UNAVAILABLE");

        const data = responseSchema.parse(
          await response.json(),
        );

        if (data.game !== game || data.season !== season)
          throw new Error("ELO_SCOPE_MISMATCH");

        if (data.series.some(
          (item) => item.history.at(-1) !== item.rating,
        )) {
          throw new Error("ELO_HISTORY_MISMATCH");
        }

        if (!disposed) setSeries(data.series);
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      })
      .finally(() => {
        window.clearTimeout(timeout);
        if (!disposed) setLoading(false);
      });

    return () => {
      disposed = true;
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [game, season, attempt]);

  const visible = selected
    ? series.filter((item) => item.username === selected)
    : series;

  const values = series.flatMap((item) => item.history);

  const rawMin = values.length ? Math.min(...values) : 0;
  const rawMax = values.length ? Math.max(...values) : 1;

  const step = Math.max(
    10,
    Math.ceil((rawMax - rawMin) / 40) * 10,
  );

  const minimum = Math.max(
    0,
    Math.floor(rawMin / step) * step - step,
  );

  const maximum = Math.ceil(rawMax / step) * step + step;
  const ticks = Array.from({ length: 5 }, (_, i) =>
    Math.round(maximum - (i / 4) * (maximum - minimum)),
  );

  const longest = Math.max(
    2,
    ...series.map((item) => item.history.length),
  );

  const y = (rating: number) =>
    12 + ((maximum - rating) /
      Math.max(1, maximum - minimum)) * 100;

  const x = (index: number, length: number) =>
    46 + ((longest - length + index) /
      (longest - 1)) * 302;

  return (
    <section
      dir="rtl"
      data-home-elo-chart="true"
      className="mb-3 min-w-0 overflow-hidden rounded-2xl border border-primary/15 bg-card p-3 sm:mb-4 sm:p-4"
    >
      <header className="mb-2 flex items-center gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
          <Activity className="size-5" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-black sm:text-base">
            روند قدرت رقابتی
          </h3>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            تغییرات واقعی امتیاز Elo
          </p>
        </div>

        <span className="shrink-0 rounded-full border border-success/20 bg-success/5 px-2 py-1 text-[10px] font-bold text-success">
          نتایج رسمی
        </span>
      </header>

      {loading && (
        <p role="status" className="py-6 text-center text-xs text-muted-foreground">
          در حال دریافت تاریخچه امتیازات...
        </p>
      )}

      {failed && (
        <button
          type="button"
          onClick={() => setAttempt((n) => n + 1)}
          className="flex min-h-11 w-full items-center justify-center gap-2 text-xs text-primary"
        >
          <RefreshCw className="size-4" />
          تلاش دوباره برای دریافت نمودار
        </button>
      )}

      {!loading && !failed && series.length === 0 && (
        <p className="py-3 text-center text-xs text-muted-foreground">
          هنوز تاریخچه کافی برای رسم نمودار وجود ندارد.
        </p>
      )}

      {!loading && !failed && series.length > 0 && (
        <>
          <div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] lg:items-center">

            <div className="min-w-0">
              <svg
                style={{ direction: "ltr" }}
                viewBox="0 0 360 142"
                role="img"
                aria-label="نمودار تغییرات واقعی امتیاز Elo از مسابقات قدیمی به جدید"
                className="h-[138px] w-full sm:h-[178px]"
              >
                {ticks.map((tick) => (
                  <g key={tick}>
                    <line
                      x1="42"
                      x2="350"
                      y1={y(tick)}
                      y2={y(tick)}
                      stroke="currentColor"
                      strokeOpacity=".12"
                      strokeDasharray="3 4"
                    />
                    <text
                      x="35"
                      y={y(tick) + 3}
                      textAnchor="end"
                      fontSize="9"
                      fill="currentColor"
                      opacity=".6"
                    >
                      {formatNumber(tick)}
                    </text>
                  </g>
                ))}

                {visible.map((item) => {
                  const color = COLORS[series.indexOf(item)];

                  const points = item.history.map((rating, i) =>
                    `${x(i, item.history.length)},${y(rating)}`
                  ).join(" ");

                  const last = item.history.length - 1;

                  return (
                    <g key={item.username}>
                      <title>{item.gamerTag}</title>

                      <polyline
                        points={points}
                        stroke={color}
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        fill="none"
                        vectorEffect="non-scaling-stroke"
                      />

                      {item.history.map((rating, i) => (
                        <circle
                          key={i}
                          cx={x(i, item.history.length)}
                          cy={y(rating)}
                          r={i === last ? 3.8 : 2}
                          fill={color}
                        >
                          <title>
                            {item.gamerTag}: {formatNumber(rating)}
                          </title>
                        </circle>
                      ))}
                    </g>
                  );
                })}

                <text x="46" y="134" fontSize="9" fill="currentColor" opacity=".6">
                  قدیمی‌تر
                </text>

                <text x="348" y="134" textAnchor="end" fontSize="9" fill="currentColor" opacity=".6">
                  آخرین نتیجه
                </text>
              </svg>
            </div>

            <div className="flex min-w-0 gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
              {series.map((item, index) => {
                const delta =
                  item.rating - item.history[item.history.length - 2];

                const focused =
                  selected === null || selected === item.username;

                return (
                  <button
                    key={item.username}
                    type="button"
                    aria-pressed={selected === item.username}
                    aria-label={`نمایش روند امتیاز ${item.gamerTag}`}
                    onClick={() => setSelected(
                      selected === item.username
                        ? null
                        : item.username
                    )}
                    className={`min-w-[136px] flex-1 rounded-xl border bg-background/50 px-3 py-2 text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      focused
                        ? "border-primary/20"
                        : "border-border opacity-50"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: COLORS[index] }}
                      />
                      <bdi className="truncate text-[11px] font-bold">
                        {item.gamerTag}
                      </bdi>
                    </div>

                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="font-mono-num text-base font-black">
                        {formatNumber(item.rating)}
                      </span>

                      <bdi
                        className={`font-mono-num text-xs font-bold ${
                          delta > 0
                            ? "text-success"
                            : delta < 0
                              ? "text-destructive"
                              : "text-muted-foreground"
                        }`}
                      >
                        {delta > 0 ? "+" : ""}
                        {formatNumber(delta)}
                      </bdi>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <footer className="mt-2 flex items-center gap-1.5 border-t border-border/50 pt-2 text-[10px] leading-5 text-muted-foreground">
            <TrendingUp className="size-3.5 shrink-0 text-primary" />
            <span className="flex-1">
              حداکثر ۱۲ مسابقه اخیر هر بازیکن؛ محور افقی ترتیب مسابقات است، نه تاریخ مشترک.
            </span>
            {selected && (
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="min-h-10 shrink-0 font-bold text-primary"
              >
                نمایش همه
              </button>
            )}
          </footer>
        </>
      )}
    </section>
  );
}
