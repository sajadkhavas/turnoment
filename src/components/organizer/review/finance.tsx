import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { Wallet, Ticket, Download, Clock, Check, ShieldCheck, ArrowLeft } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { organizerRequest } from "@/lib/organizer-api";
import { useReview } from "./review-context";
import { faNumber, money, tehranDate } from "@/lib/organizer-review/rules";
const schema = z.object({
  available: z.number(),
  serverTime: z.string(),
  items: z.array(
    z.object({
      id: z.number(),
      quantity: z.number(),
      remaining: z.number(),
      startsAt: z.string(),
      expiresAt: z.string(),
      revoked: z.boolean(),
      reason: z.string(),
    }),
  ),
});
const receiptLabels: Record<string, string> = {
  review: "در انتظار بررسی",
  approved: "تأییدشده",
  rejected: "رد شده",
};
function csvCell(value: unknown) {
  let text = String(value ?? "");
  if (/^[=+@\-\t\r]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}
export function LiveFinance() {
  const { centerId, rawEvents } = useReview();
  const [tab, setTab] = useState("credits");
  const [credit, setCredit] = useState<z.infer<typeof schema>>();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setCredit(undefined);
    setError("");
    organizerRequest(`center-admin/centers/${centerId}/credits/`)
      .then((raw) => {
        if (active) setCredit(schema.parse(raw));
      })
      .catch((e) => {
        if (active) setError(organizerErrorMessage(e));
      });
    return () => {
      active = false;
    };
  }, [centerId, rawEvents]);
  const grants = credit?.items || [];
  const now = credit ? Date.parse(credit.serverTime) : Date.now();
  const active = grants.filter(
    (g) => !g.revoked && Date.parse(g.startsAt) <= now && Date.parse(g.expiresAt) > now,
  );
  const allocation = active.reduce((s, g) => s + g.quantity, 0);
  const expiry = active
    .filter((g) => g.remaining > 0)
    .sort((a, b) => Date.parse(a.expiresAt) - Date.parse(b.expiresAt))[0]?.expiresAt;
  const current = rawEvents.filter((e) => e.published && e.lifecycle !== "cancelled");
  const expected = current.reduce((s, e) => s + e.entryFee * e.registeredCount * e.teamSize, 0);
  const promised = current.reduce((s, e) => s + e.prizes.reduce((p, g) => p + g.amount, 0), 0);
  const receipts = rawEvents.flatMap((e) =>
    e.receipts.filter((r) => r.kind === "prize").map((r) => ({ ...r, title: e.title })),
  );
  const paid = receipts.filter((r) => r.state === "approved").reduce((s, r) => s + r.amount, 0);
  function exportReport() {
    const rows =
      tab === "credits"
        ? [
            ["تخصیص", "تعداد", "مانده", "انقضا", "وضعیت"],
            ...grants.map((g) => [
              g.reason,
              g.quantity,
              g.remaining,
              g.expiresAt,
              g.revoked ? "لغوشده" : Date.parse(g.expiresAt) <= now ? "منقضی" : "فعال",
            ]),
          ]
        : tab === "entries"
          ? [
              ["مسابقه", "ثبت‌نام", "ورودی هر نفر (تومان)", "ورودی مورد انتظار (تومان)"],
              ...current.map((e) => [
                e.title,
                e.registeredCount,
                e.entryFee,
                e.entryFee * e.registeredCount * e.teamSize,
              ]),
            ]
          : [
              ["مسابقه", "رتبه", "مبلغ (تومان)", "وضعیت", "تاریخ"],
              ...receipts.map((r) => [
                r.title,
                r.place,
                r.amount,
                receiptLabels[r.state],
                r.paidAt,
              ]),
            ];
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `center-finance-${tab}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="review-eyebrow">شفاف، جدا و قابل پیگیری</p>
          <h1>مالی و اعتبارها</h1>
          <p>هزینه انتشار، ورودی بازیکنان و جایزه‌ها را جدا دنبال کنید.</p>
        </div>
        <Button variant="outline" disabled={tab === "credits" && !credit} onClick={exportReport}>
          <Download />
          دریافت گزارش
        </Button>
      </div>
      <div className="lifecycle-tabs">
        {[
          { key: "credits", label: "اعتبار انتشار" },
          { key: "entries", label: "ورودی بازیکنان" },
          { key: "prizes", label: "جایزه‌ها و رسیدها" },
        ].map((item) => (
          <Button
            key={item.key}
            variant="ghost"
            className={tab === item.key ? "selected" : ""}
            onClick={() => setTab(item.key)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      {error && (
        <p role="alert" className="review-info text-destructive">
          {error}
        </p>
      )}
      {tab === "credits" ? (
        <>
          <section className="credit-wide">
            <div>
              <span className="review-eyebrow">اعتبارهای انتشار مرکز</span>
              <h2>
                <strong>{credit ? faNumber(credit.available) : "—"}</strong> اعتبار آماده استفاده
              </h2>
              <p>
                از {faNumber(allocation)} اعتبار فعال{" "}
                {expiry ? `· نزدیک‌ترین انقضا ${tehranDate(expiry)}` : ""}
              </p>
            </div>
            <Ticket size={55} />
          </section>
          <div className="finance-facts">
            {[
              {
                icon: Check,
                title: "پیش‌نویس رایگان است",
                text: "ذخیره یا ویرایش پیش‌نویس اعتباری مصرف نمی‌کند.",
              },
              {
                icon: Clock,
                title: "تاریخ انقضا را بررسی کنید",
                text: "اعتبار استفاده‌نشده در زمان تعیین‌شده منقضی می‌شود؛ تمدید خودکار فعال نیست.",
              },
              {
                icon: ShieldCheck,
                title: "مصرف فقط پس از انتشار",
                text: "هر مسابقه پس از انتشار موفق یک اعتبار مصرف می‌کند؛ تلاش تکراری مصرف جدید ندارد.",
              },
            ].map((item) => (
              <div key={item.title}>
                <item.icon size={18} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
          <div className="section-heading mt-8">
            <h2>تاریخچه تخصیص اعتبار</h2>
          </div>
          <div className="event-table-wrap">
            <table className="review-table">
              <thead>
                <tr>
                  <th>تخصیص</th>
                  <th>تعداد</th>
                  <th>مصرف‌شده</th>
                  <th>مانده</th>
                  <th>انقضا · تهران</th>
                  <th>وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {grants.map((g) => (
                  <tr key={g.id}>
                    <td>
                      {g.reason === "initial-center-publication-allowance-v1"
                        ? "سهمیه اولیه مرکز"
                        : g.reason}
                    </td>
                    <td>{faNumber(g.quantity)}</td>
                    <td>{faNumber(g.quantity - g.remaining)}</td>
                    <td>{faNumber(g.remaining)}</td>
                    <td>{tehranDate(g.expiresAt)}</td>
                    <td>
                      {g.revoked
                        ? "لغوشده"
                        : Date.parse(g.expiresAt) <= now
                          ? "منقضی"
                          : Date.parse(g.startsAt) > now
                            ? "آینده"
                            : "فعال"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {credit && !grants.length && (
              <p className="review-empty">اعتباری تخصیص داده نشده است.</p>
            )}
          </div>
        </>
      ) : tab === "entries" ? (
        <>
          <div className="finance-facts">
            <div>
              <h3>ورودی مورد انتظار</h3>
              <strong>{money(expected)}</strong>
              <p>بر اساس ثبت‌نام‌های قطعی؛ این مبلغ وصول‌شده نیست.</p>
            </div>
            <div>
              <h3>پرداخت بازیکنان</h3>
              <p>پرداخت ورودی با مرکز است و رسید انتشار آن را تأیید نمی‌کند.</p>
            </div>
            <div>
              <h3>ورودی رایگان</h3>
              <strong>{faNumber(current.filter((e) => !e.entryFee).length)} مسابقه</strong>
            </div>
          </div>
          <div className="event-table-wrap">
            <table className="review-table">
              <thead>
                <tr>
                  <th>مسابقه</th>
                  <th>ثبت‌نام قطعی</th>
                  <th>ورودی هر نفر</th>
                  <th>مورد انتظار</th>
                </tr>
              </thead>
              <tbody>
                {current.map((e) => (
                  <tr key={e.id}>
                    <td>{e.title}</td>
                    <td>{faNumber(e.registeredCount)}</td>
                    <td>{money(e.entryFee)}</td>
                    <td>{money(e.entryFee * e.registeredCount * e.teamSize)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <div className="finance-facts">
            <div>
              <h3>جوایز وعده‌داده‌شده</h3>
              <strong>{money(promised)}</strong>
            </div>
            <div>
              <h3>رسیدهای در انتظار بررسی</h3>
              <strong>{faNumber(receipts.filter((r) => r.state === "review").length)} رسید</strong>
            </div>
            <div>
              <h3>رسیدهای تأییدشده مدیریت</h3>
              <strong>{money(paid)}</strong>
              <p>تأیید بازیکن مستقل از تأیید رسید است.</p>
            </div>
          </div>
          <div className="receipt-list">
            {receipts.map((r) => (
              <article key={r.id}>
                <Wallet />
                <div>
                  <strong>
                    {r.title} · جایزه رتبه {faNumber(r.place || 0)}
                  </strong>
                  <p>
                    {money(r.amount)} · {tehranDate(r.paidAt)}
                  </p>
                  <span className="status-pill draft">{receiptLabels[r.state]}</span>
                </div>
                <Button variant="outline" asChild>
                  <Link to="/dashboard/center-tournaments/$id" params={{ id: r.tournamentId }}>
                    پیگیری رسید
                    <ArrowLeft />
                  </Link>
                </Button>
              </article>
            ))}
            {!receipts.length && <p className="review-empty">رسید جایزه‌ای ثبت نشده است.</p>}
          </div>
        </>
      )}
    </>
  );
}
