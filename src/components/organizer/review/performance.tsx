import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { useState, useEffect } from "react";
import { BarChart3, Trophy, Users, UserCheck, Repeat } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useReview } from "./review-context";
import { organizerRequest } from "@/lib/organizer-api";
import { faNumber, tehranDate, isoToJalaliInput, jalaliToISO } from "@/lib/organizer-review/rules";
const schema = z.object({
  completedEvents: z.number(),
  uniqueSoloPlayers: z.number(),
  attendanceRate: z.number().nullable(),
  returningSoloRate: z.number().nullable(),
  registrations: z.number(),
  daily: z.array(z.object({ date: z.string(), count: z.number() })),
});
export function LivePerformance() {
  const { centerId } = useReview();
  const [range, setRange] = useState("month");
  const [table, setTable] = useState(false);
  const [data, setData] = useState<z.infer<typeof schema>>();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setData(undefined);
    setError("");
    const now = new Date();
    const [y, m, d] = isoToJalaliInput(now.toISOString()).split(" ")[0].split("/");
    let since = jalaliToISO(`${y}/${m}/01 00:00`);
    if (range === "week") {
      const weekday = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Tehran",
        weekday: "short",
      }).format(now);
      const offset = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"].indexOf(weekday);
      since = new Date(
        Date.parse(jalaliToISO(`${y}/${m}/${d} 00:00`)) - offset * 86400000,
      ).toISOString();
    }
    organizerRequest(
      `center-admin/centers/${centerId}/performance/?since=${encodeURIComponent(since)}`,
    )
      .then((raw) => {
        if (active) setData(schema.parse(raw));
      })
      .catch((e) => {
        if (active) setError(organizerErrorMessage(e));
      });
    return () => {
      active = false;
    };
  }, [centerId, range]);
  const max = Math.max(1, ...(data?.daily.map((x) => x.count) || []));
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="review-eyebrow">رقابت بهتر با تصمیم دقیق‌تر</p>
          <h1>عملکرد مرکز</h1>
          <p>گزارش ثبت‌نام‌ها و حضور واقعی مرکز.</p>
        </div>
        <select
          className="review-input range-select"
          aria-label="بازه گزارش"
          value={range}
          onChange={(e) => setRange(e.target.value)}
        >
          <option value="month">ماه جاری شمسی</option>
          <option value="week">هفته جاری</option>
        </select>
      </div>
      {error && (
        <p role="alert" className="review-info text-destructive">
          {error}
        </p>
      )}
      <div className="overview-stats">
        {[
          {
            label: "مسابقه‌های پایان‌یافته",
            value: data?.completedEvents,
            icon: Trophy,
            meta: "با زمان شروع در بازه گزارش",
          },
          {
            label: "بازیکنان یکتا",
            value: data?.uniqueSoloPlayers,
            icon: Users,
            meta: "در مسابقات انفرادی",
          },
          {
            label: "نرخ اعلام حضور",
            value: data?.attendanceRate,
            icon: UserCheck,
            meta: "از ثبت‌نام‌های قطعی",
            percent: true,
          },
          {
            label: "بازیکنان بازگشتی",
            value: data?.returningSoloRate,
            icon: Repeat,
            meta: "با ثبت‌نام انفرادی در دوره‌های قبل",
            percent: true,
          },
        ].map((s) => (
          <article key={s.label} className="stat-item">
            <div className="stat-top">
              <span>{s.label}</span>
              <s.icon size={20} />
            </div>
            <strong>
              {s.value === null || s.value === undefined
                ? "—"
                : `${faNumber(s.value)}${s.percent ? "٪" : ""}`}
            </strong>
            <small className="stat-meta">{s.meta}</small>
          </article>
        ))}
      </div>
      <div className="section-heading">
        <h2>
          <BarChart3 size={18} />
          روند ثبت‌نام
        </h2>
        <Button variant="outline" onClick={() => setTable(!table)}>
          {table ? "نمای نمودار" : "نمای جدول"}
        </Button>
      </div>
      {!data ? (
        <div role="status" className="review-empty">
          {error ? "گزارش دریافت نشد." : "در حال دریافت گزارش…"}
        </div>
      ) : !data.registrations ? (
        <div className="review-empty">
          <BarChart3 size={38} />
          <h3>برای این بازه ثبت‌نامی وجود ندارد</h3>
        </div>
      ) : table ? (
        <div className="event-table-wrap">
          <table className="review-table">
            <thead>
              <tr>
                <th>روز</th>
                <th>ثبت‌نام قطعی</th>
              </tr>
            </thead>
            <tbody>
              {data.daily.map((item) => (
                <tr key={item.date}>
                  <td>{tehranDate(item.date + "T12:00:00+03:30")}</td>
                  <td>{faNumber(item.count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          className="performance-chart"
          role="img"
          aria-label={`روند ${faNumber(data.registrations)} ثبت‌نام در بازه انتخاب‌شده`}
        >
          <div className="chart-axis">
            {[max, Math.round(max * 0.75), Math.round(max * 0.5), Math.round(max * 0.25), 0].map(
              (n, i) => (
                <span key={i}>{faNumber(n)}</span>
              ),
            )}
          </div>
          <div className="chart-bars" style={{ overflowX: "auto", justifyContent: "flex-start" }}>
            {data.daily.map((item) => (
              <div key={item.date} style={{ minWidth: range === "month" ? 38 : 62, flex: 1 }}>
                <div
                  className="chart-bar"
                  style={{
                    height: `${(item.count / max) * 190}px`,
                    minHeight: item.count ? 3 : 0,
                    background: "var(--primary)",
                  }}
                  title={`${tehranDate(item.date + "T12:00:00+03:30")}: ${faNumber(item.count)}`}
                >
                  <span>{faNumber(item.count)}</span>
                </div>
                <small>
                  {tehranDate(item.date + "T12:00:00+03:30", {
                    month: "numeric",
                    day: "numeric",
                    year: undefined,
                  })}
                </small>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
