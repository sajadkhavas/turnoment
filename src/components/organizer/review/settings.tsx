import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { useState, useEffect, useRef } from "react";
import { Settings, HelpCircle, Save, ChevronLeft } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { organizerRequest } from "@/lib/organizer-api";
import { useReview } from "./review-context";
const schema = z.object({
  revision: z.string(),
  optional: z.object({ tournament: z.boolean(), match: z.boolean(), challenge: z.boolean() }),
});
export function LiveOrganizerSettings() {
  const { notify } = useReview();
  const [data, setData] = useState<z.infer<typeof schema>>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const path = "me/settings/notification-preferences/";
  useEffect(() => {
    let active = true;
    organizerRequest(path)
      .then((raw) => {
        if (active) setData(schema.parse(raw));
      })
      .catch((e) => {
        if (active) setError(organizerErrorMessage(e));
      });
    return () => {
      active = false;
    };
  }, []);
  async function save() {
    if (!data || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const raw = (await organizerRequest(path, "PATCH", data)) as { settings: unknown };
      setData(schema.parse(raw.settings));
      notify("تنظیمات اعلان‌های حساب ذخیره شد.");
    } catch (e) {
      setError(e instanceof Error ? organizerErrorMessage(e) : "ذخیره انجام نشد؛ تنظیمات را تازه کنید.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="review-eyebrow">حساب، ارتباط و همراهی</p>
          <h1>تنظیمات و راهنما</h1>
          <p>ترجیحات حساب فعال و راهنمای مدیریت مرکز.</p>
        </div>
      </div>
      {error && (
        <p role="alert" className="review-info text-destructive">
          {error}
        </p>
      )}
      <div className="settings-band">
        <h2>
          <Settings size={20} />
          تنظیمات اعلان‌های حساب
        </h2>
        {data ? (
          (
            [
              ["tournament", "مسابقات"],
              ["match", "بازی‌ها و نتایج"],
              ["challenge", "چالش‌ها"],
            ] as const
          ).map(([key, label]) => (
            <label key={key}>
              <span>{label}</span>
              <input
                type="checkbox"
                disabled={busy}
                checked={data.optional[key]}
                onChange={(e) =>
                  setData({ ...data, optional: { ...data.optional, [key]: e.target.checked } })
                }
              />
            </label>
          ))
        ) : (
          <p role="status">در حال دریافت تنظیمات…</p>
        )}
        <p>پیام‌های ضروری حساب و سامانه همیشه فعال هستند.</p>
        <Button disabled={!data || busy} onClick={() => void save()}>
          <Save />
          ذخیره تنظیمات
        </Button>
      </div>
      <div className="settings-band">
        <h2>
          <HelpCircle size={20} />
          پاسخ‌های کوتاه
        </h2>
        {[
          {
            q: "اعتبار انتشار چه زمانی مصرف می‌شود؟",
            a: "هنگام انتشار موفق مسابقه یک اعتبار مصرف می‌شود. ذخیره پیش‌نویس اعتبار مصرف نمی‌کند. اعتبار منقضی قابل استفاده نیست.",
          },
          {
            q: "اگر بازیکن حاضر نشد چه کنم؟",
            a: "حضور را پیش از ساخت جدول بررسی کنید؛ فقط ثبت‌نام‌های قطعی با حضور ثبت‌شده وارد جدول می‌شوند.",
          },
          {
            q: "نتیجه را چه کسی ثبت می‌کند؟",
            a: "مالک یا مدیر مرکز نتیجه را در میز روز مسابقه پس از پایان هر بازی ثبت می‌کند.",
          },
          {
            q: "چطور مسابقه را سریع برگزار کنم؟",
            a: "از مسابقه جدید، زمان شروع ۱۰ یا ۳۰ دقیقه‌ای را انتخاب کنید؛ زمان ثبت‌نام و اعلام حضور خودکار تنظیم می‌شود.",
          },
        ].map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
      <Button variant="outline" asChild>
        <a href="/dashboard/settings">
          تنظیمات حساب <ChevronLeft />
        </a>
      </Button>
    </>
  );
}
