import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { useEffect, useState } from "react";
import { organizerRequest, receiptListSchema, type Receipt } from "@/lib/organizer-api";
import { ReceiptCard } from "./center-panel";

export function FinancePage({ operator = false }: { operator?: boolean }) {
  const [items, setItems] = useState<Receipt[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const path = operator ? "operator/finance/receipts/" : "me/prizes/";
  useEffect(() => {
    let active = true;
    setLoading(true);
    organizerRequest(path)
      .then((raw) => {
        if (active) setItems(receiptListSchema.parse(raw).items);
      })
      .catch((e) => {
        if (active) setError(organizerErrorMessage(e));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [path]);
  async function command(receipt: Receipt, decision: string, note: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await organizerRequest(
        operator
          ? `operator/finance/receipts/${receipt.id}/review/`
          : `me/prizes/${receipt.id}/response/`,
        "POST",
        operator ? { decision, note } : { response: decision, note },
      );
      setItems(receiptListSchema.parse(await organizerRequest(path)).items);
    } catch (e) {
      setError(e instanceof Error ? organizerErrorMessage(e) : "ثبت انجام نشد.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="space-y-5" dir="rtl">
      <h1 className="text-2xl font-bold">
        {operator ? "بررسی مالی پلتفرم" : "جوایز و رسیدهای من"}
      </h1>
      <p>
        {operator
          ? "رسید را با گردش واقعی حساب تطبیق بده؛ تصویر رسید به‌تنهایی تأیید پرداخت نیست. تأیید سهم پلتفرم امکان انتشار مسابقه را فعال می‌کند."
          : "رسید پرداخت را بررسی کن و دریافت وجه یا مغایرت را ثبت کن. فقط رسیدهای مربوط به حساب خودت نمایش داده می‌شوند."}
      </p>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {loading && <p role="status">در حال دریافت…</p>}
      {!loading && !error && !items.length && <p>رسیدی ثبت نشده است.</p>}
      {items.map((r) => (
        <article key={r.id} className="space-y-3">
          <ReceiptCard receipt={r} />
          {((operator && r.state === "review") || (!operator && !r.playerResponse)) && (
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const d = new FormData(e.currentTarget);
                void command(r, String(d.get("decision")), String(d.get("note")));
              }}
            >
              <label className="flex flex-col gap-2">
                {operator ? "نتیجه بررسی" : "وضعیت دریافت"}
                <select
                  className="rounded-xl border border-border bg-background p-3"
                  name="decision"
                >
                  <option value={operator ? "approved" : "received"}>
                    {operator ? "تأیید پس از تطبیق بانکی" : "وجه را دریافت کردم"}
                  </option>
                  <option value={operator ? "rejected" : "disputed"}>
                    {operator ? "رد رسید" : "وجه دریافت نشده یا مغایرت دارد"}
                  </option>
                </select>
              </label>
              <label className="flex flex-col gap-2">
                توضیح
                <textarea
                  className="rounded-xl border border-border bg-background p-3"
                  name="note"
                  required
                  minLength={10}
                  maxLength={operator ? 2000 : 1000}
                />
              </label>
              <button
                disabled={busy}
                className="rounded-xl bg-primary p-3 text-primary-foreground disabled:opacity-50"
              >
                ثبت {operator ? "نظر مدیریت" : "پاسخ"}
              </button>
            </form>
          )}
          {operator && r.playerResponse === "disputed" && (
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const note = String(new FormData(e.currentTarget).get("note"));
                if (busy) return;
                setBusy(true);
                setError("");
                organizerRequest(`operator/finance/receipts/${r.id}/followup/`, "POST", { note })
                  .then(() => organizerRequest(path))
                  .then((raw) => setItems(receiptListSchema.parse(raw).items))
                  .catch((e) => setError(organizerErrorMessage(e)))
                  .finally(() => setBusy(false));
              }}
            >
              <label>
                نتیجه پیگیری اعتراض بازیکن
                <textarea
                  className="w-full rounded-xl border border-border bg-background p-3"
                  name="note"
                  required
                  minLength={10}
                  maxLength={2000}
                  defaultValue={r.followupNote || ""}
                />
              </label>
              <button disabled={busy} className="rounded-xl border border-primary p-3">
                ثبت پیگیری و نمایش به بازیکن
              </button>
            </form>
          )}
        </article>
      ))}
    </section>
  );
}

