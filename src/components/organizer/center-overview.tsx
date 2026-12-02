import {
  ArrowUpLeft,
  Trophy,
  Users,
  Wallet,
  CircleAlert,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";
import type { OrganizerTournament } from "@/lib/organizer-api";

const money = (value: number) => `${value.toLocaleString("fa-IR")} تومان`;
const number = (value: number) => value.toLocaleString("fa-IR");
const terminal = (t: OrganizerTournament) => ["completed", "cancelled"].includes(t.lifecycle);
const stateLabels: Record<string, string> = {
  registration_open: "ثبت‌نام باز",
  filling: "در حال تکمیل",
  registration_closed: "ثبت‌نام بسته",
  upcoming: "آینده",
  check_in: "اعلام حضور",
  in_progress: "در حال برگزاری",
  completed: "پایان‌یافته",
  cancelled: "لغو شده",
};
const receiptLabels: Record<string, string> = {
  review: "در انتظار بررسی",
  approved: "تأییدشده",
  rejected: "ردشده",
};

export function CenterOverview({
  events,
  canEdit,
  onOpen,
}: {
  events: OrganizerTournament[];
  canEdit: boolean;
  onOpen: (financial: boolean) => void;
}) {
  const live = events.filter((t) => t.published && !terminal(t));
  const unpaid = events.filter(
    (t) => !terminal(t) && ["unpaid", "rejected"].includes(t.commissionState),
  );
  const review = events.flatMap((t) => t.receipts).filter((r) => r.state === "review");
  const next = live
    .slice()
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
    .slice(0, 4);
  const tasks = [
    ...unpaid.map((t) => ({
      id: t.id,
      title: t.title,
      note: "رسید سهم پلتفرم را ثبت یا اصلاح کن.",
      finance: false,
    })),
    ...events
      .filter((t) => !t.published && !terminal(t) && t.commissionState === "paid")
      .map((t) => ({
        id: t.id,
        title: t.title,
        note: "سهم تأیید شده؛ زمان‌ها را بررسی و مسابقه را منتشر کن.",
        finance: false,
      })),
    ...events
      .filter((t) => t.receipts.some((r) => r.playerResponse === "disputed"))
      .map((t) => ({
        id: t.id,
        title: t.title,
        note: "بازیکن درباره دریافت جایزه اعتراض ثبت کرده است.",
        finance: true,
      })),
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            title: "مسابقه فعال",
            value: number(live.length),
            icon: Trophy,
            caption: "منتشرشده و پایان‌نیافته",
          },
          {
            title: "ثبت‌نام فعال",
            value: number(live.reduce((sum, t) => sum + t.registeredCount, 0)),
            icon: Users,
            caption: "مجموع ثبت‌نام فرد یا تیم",
          },
          {
            title: "سهم در انتظار پرداخت",
            value: money(unpaid.reduce((sum, t) => sum + t.commission, 0)),
            icon: Wallet,
            caption: "بر اساس ظرفیت اعلام‌شده",
          },
          {
            title: "رسید در حال بررسی",
            value: number(review.length),
            icon: CircleAlert,
            caption: "کمیسیون و جایزه",
          },
        ].map(({ title, value, icon: Icon, caption }) => (
          <article key={title} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="mb-5 flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">{title}</span>
              <Icon size={18} className="text-primary" />
            </div>
            <p className="text-lg font-black sm:text-xl">{value}</p>
            <p className="mt-2 text-xs leading-6 text-muted-foreground">{caption}</p>
          </article>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-5 flex items-center gap-2 font-bold">
            <CircleAlert size={18} className="text-primary" /> کارهای منتظر اقدام
          </h2>
          {tasks.length ? (
            <div className="space-y-3">
              {tasks.slice(0, 6).map((task) => (
                <button
                  key={task.id + task.note}
                  onClick={() => onOpen(task.finance)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-border p-4 text-right transition-colors hover:border-primary/40"
                >
                  <span>
                    <span className="block text-sm font-bold">{task.title}</span>
                    <span className="mt-2 block text-xs leading-6 text-muted-foreground">
                      {task.note}
                    </span>
                  </span>
                  <ArrowUpLeft size={17} className="shrink-0 text-primary" />
                </button>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto mb-3 text-primary" size={28} />
              <p className="text-sm">اقدام فوری مالی یا انتشار در این فهرست وجود ندارد.</p>
              <p className="mt-2 text-xs text-muted-foreground">
                برای حضور، جدول و اجرای بازی‌ها وارد مسابقه شو.
              </p>
            </div>
          )}
          {!canEdit && (
            <p className="mt-4 text-xs text-muted-foreground">
              حساب همکار دسترسی مشاهده دارد؛ تغییرات با مالک یا مدیر است.
            </p>
          )}
        </section>
        <section className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold">
              <CalendarDays size={18} className="text-primary" /> تقویم مسابقات فعال
            </h2>
            <button className="text-xs text-primary" onClick={() => onOpen(false)}>
              همه مسابقات
            </button>
          </div>
          {next.length ? (
            next.map((t) => (
              <div key={t.id} className="border-b border-border py-4 last:border-0">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold">{t.title}</h3>
                  <span className="rounded-lg bg-primary/10 px-2 py-1 text-xs text-primary">
                    {stateLabels[t.lifecycle] || "نیازمند بررسی"}
                  </span>
                </div>
                <p className="mt-3 text-xs leading-6 text-muted-foreground">
                  {new Date(t.startsAt).toLocaleString("fa-IR", {
                    timeZone: "Asia/Tehran",
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}{" "}
                  · زمان تهران
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {number(t.registeredCount)} از {number(t.capacity)}{" "}
                  {t.mode === "team" ? "تیم" : "بازیکن"}
                </p>
              </div>
            ))
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">
              مسابقه فعال منتشرشده‌ای ثبت نشده است.
            </p>
          )}
        </section>
      </div>
      <p className="text-xs leading-6 text-muted-foreground">
        این خلاصه از حداکثر ۱۰۰ مسابقه اخیر محاسبه می‌شود؛ آمار درآمد یا تأیید وصول بانکی نیست.
      </p>
    </div>
  );
}

export function CenterFinance({
  events,
  instructions,
}: {
  events: OrganizerTournament[];
  instructions: string;
}) {
  const receipts = events.flatMap((t) => t.receipts.map((r) => ({ ...r, title: t.title })));
  const prizes = events
    .filter((t) => t.lifecycle === "completed")
    .flatMap((t) =>
      t.prizes.map((p) => ({
        id: t.id,
        title: t.title,
        place: p.place,
        amount: p.amount,
        receipt: t.receipts.find(
          (r) => r.kind === "prize" && r.place === p.place && r.state !== "rejected",
        ),
      })),
    );
  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
        <h2 className="mb-3 font-bold">سهم پلتفرم و مقصد پرداخت</h2>
        <p className="text-sm leading-8">
          ۱۰٪ × ظرفیت نفرات × ورودی هر نفر؛ در مسابقه تیمی ظرفیت تیم در تعداد اعضای هر تیم ضرب
          می‌شود. انتشار پس از تأیید سهم امکان‌پذیر است.
        </p>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
          {instructions ||
            "حساب مقصد هنوز توسط مدیریت تنظیم نشده است؛ تا اعلام حساب معتبر وجهی واریز نکن."}
        </p>
      </section>
      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="mb-4 font-bold">پیگیری جوایز مسابقات پایان‌یافته</h2>
        {!prizes.length && (
          <p className="text-sm text-muted-foreground">
            هنوز جایزه‌ای برای مسابقه پایان‌یافته در این فهرست وجود ندارد.
          </p>
        )}
        <div className="space-y-3">
          {prizes.map((p) => (
            <div
              key={p.id + p.place}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4"
            >
              <div>
                <p className="text-sm font-bold">
                  {p.title} · رتبه {number(p.place)}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">{money(p.amount)}</p>
              </div>
              <span className="text-xs text-primary">
                {!p.receipt
                  ? "نیازمند ثبت رسید"
                  : p.receipt.playerResponse === "disputed"
                    ? "اعتراض به دریافت"
                    : p.receipt.playerResponse === "received"
                      ? "دریافت تأییدشده توسط بازیکن"
                      : receiptLabels[p.receipt.state]}
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="mb-4 font-bold">سوابق رسیدها</h2>
        {!receipts.length ? (
          <p className="text-sm text-muted-foreground">هنوز رسیدی ثبت نشده است.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-right text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr>
                  {["مسابقه", "نوع", "مبلغ", "وضعیت", "مدرک"].map((h) => (
                    <th key={h} className="p-3 font-normal">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {receipts.map((r) => (
                  <tr key={r.id} className="border-t border-border">
                    <td className="p-3">{r.title}</td>
                    <td className="p-3">
                      {r.kind === "commission"
                        ? "سهم پلتفرم"
                        : `جایزه رتبه ${number(r.place || 0)}`}
                    </td>
                    <td className="p-3 whitespace-nowrap">{money(r.amount)}</td>
                    <td className="p-3">{receiptLabels[r.state]}</td>
                    <td className="p-3">
                      <a
                        className="text-primary underline"
                        href={r.imageUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        مشاهده
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-5 text-xs leading-6 text-muted-foreground">
          ثبت رسید جدید از داخل مسابقه انجام می‌شود. تأیید تصویر رسید، تطبیق خودکار بانکی نیست.
        </p>
      </section>
    </div>
  );
}

