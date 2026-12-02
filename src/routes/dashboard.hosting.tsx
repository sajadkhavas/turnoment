import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { organizerRequest } from "@/lib/organizer-api";

const schema = z.object({ items: z.array(z.object({
  id: z.string().uuid(), venueName: z.string(),
  state: z.enum(["received", "reviewing", "approved", "rejected"]),
  submittedAt: z.string().datetime({ offset: true }), centerReady: z.boolean(),
})) });
const labels = { received: "دریافت شده", reviewing: "در حال بررسی", approved: "تأیید شده", rejected: "رد شده" };
export const Route = createFileRoute("/dashboard/hosting")({
  head: () => ({ meta: [{ title: "پیگیری درخواست میزبانی — تورنو مچ" }, { name: "robots", content: "noindex,nofollow" }] }),
  component: HostingStatus,
});
function HostingStatus() {
  const [data, setData] = useState<z.infer<typeof schema> | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    setData(null); setError("");
    organizerRequest("me/host-applications/")
      .then(raw => { if (active) setData(schema.parse(raw)); })
      .catch(() => { if (active) setError("اطلاعات درخواست‌ها دریافت نشد؛ دوباره تلاش کن."); });
    return () => { active = false; };
  }, [version]);
  return <section className="space-y-5 rounded-2xl border border-border bg-card p-5 md:p-8">
    <h1 className="text-xl font-bold">پیگیری درخواست میزبانی</h1>
    <p className="text-sm text-muted-foreground">درخواست‌های ثبت‌شده با شمارهٔ همین حساب نمایش داده می‌شوند. تأیید درخواست به‌تنهایی دسترسی مرکز ایجاد نمی‌کند؛ مدیریت باید مرکز و مالک را متصل کند.</p>
    <button className="rounded-xl border border-border px-4 py-2" onClick={() => setVersion(v => v + 1)}>تازه‌سازی وضعیت</button>
    {error ? <p role="alert">{error}</p> : !data ? <p role="status">در حال دریافت…</p> : data.items.length === 0 ? <p>هنوز درخواستی با شمارهٔ این حساب ثبت نشده است.</p> : data.items.map(item => <article key={item.id} className="space-y-2 rounded-xl border border-border p-4">
      <h2 className="font-bold">{item.venueName}</h2><p>{labels[item.state]}</p>
      <p className="text-sm text-muted-foreground">{new Date(item.submittedAt).toLocaleString("fa-IR")}</p>
      <p className="break-all text-xs text-muted-foreground">شناسه پیگیری: {item.id}</p>
      {item.state === "approved" && (item.centerReady ? <Link className="text-primary" to="/dashboard/center">ورود به پنل گیم‌نت</Link> : <p>در انتظار اتصال مرکز توسط مدیریت.</p>)}
      {item.state === "rejected" && <p>برای بررسی مجدد، اطلاعات صحیح را از فرم درخواست میزبانی ارسال کن.</p>}
    </article>)}
    <Link className="inline-block rounded-xl bg-primary px-4 py-3 text-primary-foreground" to="/host">فرم درخواست میزبانی</Link>
  </section>;
}
