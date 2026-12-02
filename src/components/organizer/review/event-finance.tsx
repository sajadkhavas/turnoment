import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { useState } from "react";
import { Plus, Wallet, Trophy, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { JalaliDateInput } from "./date-input";
import {
  money,
  faNumber,
  tehranDate,
  isoToJalaliInput,
  jalaliToISO,
} from "@/lib/organizer-review/rules";
import { organizerRequest } from "@/lib/organizer-api";
import { useEvent } from "./use-event";
const labels: Record<string, string> = {
  review: "در انتظار بررسی",
  approved: "تأیید شده",
  rejected: "رد شده",
  paid: "تسویه شده",
  unpaid: "تسویه نشده",
  received: "دریافت تأیید شد",
  disputed: "پیگیری بازیکن",
};
export function EventFinance({ tournamentId }: { tournamentId: string }) {
  const state = useEvent(tournamentId);
  const t = state.data?.tournament;
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState("commission");
  const [place, setPlace] = useState("1");
  const [recipient, setRecipient] = useState("");
  const [bank, setBank] = useState("");
  const [paid, setPaid] = useState(() => isoToJalaliInput(new Date().toISOString()));
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const amount =
    kind === "commission"
      ? t?.commission || 0
      : t?.prizes.find((p) => p.place === Number(place))?.amount || 0;
  async function submit() {
    if (!file) {
      setError("تصویر رسید را انتخاب کنید.");
      return;
    }
    let date: string;
    try {
      date = jalaliToISO(paid);
    } catch (e) {
      setError(e instanceof Error ? organizerErrorMessage(e) : "تاریخ معتبر نیست");
      return;
    }
    const form = new FormData();
    form.set("kind", kind);
    form.set("amount", String(amount));
    form.set("bank_reference", bank.trim());
    form.set("paid_at", date);
    form.set("file", file);
    if (kind === "prize") {
      form.set("place", place);
      form.set("recipient_id", recipient);
    }
    const ok = await state.act(() =>
      organizerRequest(`center-admin/tournaments/${tournamentId}/receipts/`, "POST", form),
    );
    if (ok) {
      setOpen(false);
      setBank("");
      setFile(null);
      setRecipient("");
    }
  }
  if (state.loading)
    return (
      <p role="status" className="review-empty">
        در حال دریافت اطلاعات مالی…
      </p>
    );
  if (!t) return <p role="alert">{state.error}</p>;
  return (
    <>
      {state.error && (
        <p role="alert" className="review-info text-destructive">
          {state.error}
        </p>
      )}
      <div className="finance-facts">
        <div>
          <h3>سهم انتشار</h3>
          <strong>{money(t.commission)}</strong>
          <p>{labels[t.commissionState] || "نیازمند بررسی"}</p>
        </div>
        <div>
          <h3>ورودی هر بازیکن</h3>
          <strong>{t.entryFee ? money(t.entryFee) : "رایگان"}</strong>
        </div>
        <div>
          <h3>جوایز اعلام‌شده</h3>
          <strong>
            {t.prizes.length ? money(t.prizes.reduce((s, p) => s + p.amount, 0)) : "بدون جایزه"}
          </strong>
        </div>
      </div>
      <div className="section-heading">
        <h2>
          <Wallet />
          رسیدهای مسابقه
        </h2>
        <Button
          disabled={!state.canEdit}
          onClick={() => {
            setError("");
            setOpen(true);
          }}
        >
          <Plus />
          ثبت رسید
        </Button>
      </div>
      <div className="receipt-list">
        {t.receipts.map((r) => (
          <article key={r.id}>
            <span className="attention-icon primary">
              <ReceiptText />
            </span>
            <div>
              <strong>
                {r.kind === "commission" ? "سهم انتشار" : `جایزه رتبه ${faNumber(r.place || 0)}`}
              </strong>
              <p>
                {money(r.amount)} · {tehranDate(r.paidAt)}
              </p>
              {r.reviewNote && <p>{r.reviewNote}</p>}
              {r.playerResponse && <p>{labels[r.playerResponse] || r.playerResponse}</p>}
              {r.followupNote && <p>{r.followupNote}</p>}
            </div>
            <span className="status-pill draft">{labels[r.state] || r.state}</span>
            <Button variant="outline" asChild>
              <a href={r.imageUrl} target="_blank" rel="noreferrer">
                مشاهده رسید
              </a>
            </Button>
          </article>
        ))}
        {!t.receipts.length && (
          <div className="review-empty">هنوز رسیدی برای این مسابقه ثبت نشده است.</div>
        )}
      </div>
      <Dialog
        open={open}
        onOpenChange={(v) => {
          if (!state.busy) setOpen(v);
        }}
      >
        <DialogContent className="review-dialog" dir="rtl">
          <DialogTitle>ثبت رسید بانکی</DialogTitle>
          <DialogDescription>
            ورودی بازیکنان، سهم انتشار و جوایز مستقل از یکدیگرند.
          </DialogDescription>
          <div className="filter-grid">
            <label>
              نوع رسید
              <select value={kind} onChange={(e) => setKind(e.target.value)}>
                <option value="commission">سهم انتشار</option>
                <option value="prize" disabled={!t.prizes.length || t.lifecycle !== "completed"}>
                  جایزه بازیکن
                </option>
              </select>
            </label>
            {kind === "prize" && (
              <>
                <label>
                  رتبه
                  <select value={place} onChange={(e) => setPlace(e.target.value)}>
                    {t.prizes.map((p) => (
                      <option key={p.place} value={p.place}>
                        {faNumber(p.place)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  دریافت‌کننده
                  <select value={recipient} onChange={(e) => setRecipient(e.target.value)}>
                    <option value="">انتخاب دریافت‌کننده</option>
                    {state.participants
                      .filter((p) => p.status === "confirmed")
                      .map((p) => (
                        <option key={p.userId} value={p.userId}>
                          {p.name}
                        </option>
                      ))}
                  </select>
                </label>
              </>
            )}
            <label>
              شماره پیگیری
              <input value={bank} onChange={(e) => setBank(e.target.value)} dir="ltr" />
            </label>
          </div>
          <p>مبلغ: {money(amount)}</p>
          {kind === "commission" && (
            <p className="review-info">
              {state.data?.paymentInstructions ||
                "اطلاعات حساب مقصد هنوز اعلام نشده است؛ وجهی واریز نکنید."}
            </p>
          )}
          <JalaliDateInput label="زمان واریز به وقت تهران" value={paid} onChange={setPaid} />
          <label className="review-input">
            تصویر رسید
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>
          {(error || state.error) && <p role="alert">{error || state.error}</p>}
          <Button
            disabled={
              state.busy ||
              amount <= 0 ||
              (kind === "commission" && !state.data?.paymentInstructions) ||
              (kind === "prize" && !recipient)
            }
            onClick={() => void submit()}
          >
            ثبت رسید برای بررسی
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
