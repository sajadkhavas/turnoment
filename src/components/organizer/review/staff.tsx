import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { useState, useEffect, useRef } from "react";
import { UserPlus, ShieldCheck } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { organizerRequest } from "@/lib/organizer-api";
import { normalizeDigits } from "@/lib/organizer-review/rules";
import { useReview } from "./review-context";
const schema = z.object({
  items: z.array(
    z.object({
      membershipId: z.string(),
      userId: z.string(),
      name: z.string().optional(),
      role: z.enum(["owner", "manager", "staff"]),
      active: z.boolean(),
    }),
  ),
});
const labels = { owner: "مالک", manager: "مدیر مرکز", staff: "همکار" };
export function LiveStaff() {
  const { centerId, role, notify } = useReview();
  const path = `center-admin/centers/${centerId}/staff/`;
  const [staff, setStaff] = useState<z.infer<typeof schema>["items"]>([]);
  const [phone, setPhone] = useState("");
  const [selectedRole, setSelectedRole] = useState("staff");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    organizerRequest(path)
      .then((raw) => {
        if (active) {
          setStaff(schema.parse(raw).items);
          setLoading(false);
        }
      })
      .catch((e) => {
        if (active) {
          setError(organizerErrorMessage(e));
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [path]);
  async function change(suffix: string, method: string, body: unknown) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await organizerRequest(path + suffix, method, body);
      setStaff(schema.parse(await organizerRequest(path)).items);
      setPhone("");
      notify("دسترسی همکار ذخیره شد.");
    } catch (e) {
      setError(e instanceof Error ? organizerErrorMessage(e) : "تغییر دسترسی انجام نشد.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="review-eyebrow">هر مسئولیت، دسترسی مناسب خودش</p>
          <h1>همکاران و دسترسی‌ها</h1>
          <p>مدیریت اعضای فعال و لغو دسترسی مرکز.</p>
        </div>
      </div>
      {error && (
        <p role="alert" className="review-info text-destructive">
          {error}
        </p>
      )}
      {role === "owner" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (confirm("این حساب به همکاران مرکز اضافه شود؟"))
              void change("", "POST", { userPhone: normalizeDigits(phone), role: selectedRole });
          }}
        >
          <div className="review-form-grid">
            <label>
              <span>شماره موبایل حساب همکار</span>
              <input
                dir="ltr"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </label>
            <label>
              <span>مسئولیت</span>
              <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)}>
                <option value="manager">مدیر مرکز — مدیریت مسابقات و اطلاعات مرکز</option>
                <option value="staff">همکار — مشاهده اطلاعات مرکز</option>
              </select>
            </label>
          </div>
          <Button className="mt-4 mb-6" disabled={busy || !phone.trim()}>
            <UserPlus />
            افزودن همکار
          </Button>
        </form>
      )}
      {loading ? (
        <p role="status" className="review-empty">
          در حال دریافت همکاران…
        </p>
      ) : (
        <div className="staff-list">
          {staff.map((person) => (
            <article key={person.membershipId}>
              <span className="user-avatar">
                {(person.name || labels[person.role]).slice(0, 1)}
              </span>
              <div>
                <h3>{person.name || person.userId}</h3>
                <p>
                  {labels[person.role]} ·{" "}
                  {person.role === "owner"
                    ? "همه دسترسی‌های مرکز"
                    : person.role === "manager"
                      ? "ساخت و اجرای مسابقه و ویرایش اطلاعات"
                      : "دسترسی مشاهده"}
                </p>
              </div>
              <span className={`status-pill ${person.active ? "completed" : "draft"}`}>
                {person.active ? "فعال" : "لغوشده"}
              </span>
              {role === "owner" && person.role !== "owner" && (
                <>
                  <select
                    className="review-input"
                    aria-label={`نقش ${person.name || person.userId}`}
                    value={person.role}
                    disabled={busy}
                    onChange={(e) => {
                      if (confirm("نقش این همکار تغییر کند؟"))
                        void change(`${person.membershipId}/`, "PATCH", {
                          role: e.target.value,
                          active: person.active,
                        });
                    }}
                  >
                    <option value="manager">مدیر</option>
                    <option value="staff">همکار</option>
                  </select>
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() => {
                      if (
                        confirm(
                          person.active
                            ? "دسترسی این همکار لغو شود؟"
                            : "دسترسی این همکار فعال شود؟",
                        )
                      )
                        void change(`${person.membershipId}/`, "PATCH", {
                          role: person.role,
                          active: !person.active,
                        });
                    }}
                  >
                    {person.active ? "لغو دسترسی" : "فعال‌سازی"}
                  </Button>
                </>
              )}
            </article>
          ))}
        </div>
      )}
      <p className="review-info">
        <ShieldCheck size={16} className="inline" />
        تغییر مالک مرکز فقط با بررسی مدیریت تورنومچ انجام می‌شود. برای افزودن همکار، حساب او باید
        قبلاً ثبت شده باشد.
      </p>
    </>
  );
}
