import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { useEffect, useState, useRef } from "react";
import { Monitor, Plus, Clock, Save, Trash2 } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { organizerRequest } from "@/lib/organizer-api";
import { useReview } from "./review-context";
const equipmentSchema = z.object({
  items: z.array(z.object({ equipmentId: z.string(), label: z.string(), isPublic: z.boolean() })),
});
const stationsSchema = z.object({
  items: z.array(
    z.object({
      stationId: z.string(),
      equipmentId: z.string(),
      code: z.string(),
      state: z.string(),
    }),
  ),
});
const hoursSchema = z.object({
  items: z.array(
    z.object({ weekday: z.number(), opens: z.string(), closes: z.string(), isPublic: z.boolean() }),
  ),
});
const days = [
  { id: 5, label: "شنبه" },
  { id: 6, label: "یکشنبه" },
  { id: 0, label: "دوشنبه" },
  { id: 1, label: "سه‌شنبه" },
  { id: 2, label: "چهارشنبه" },
  { id: 3, label: "پنجشنبه" },
  { id: 4, label: "جمعه" },
];
export function LiveEquipment() {
  const { centerId, role, notify } = useReview();
  const canEdit = ["owner", "manager"].includes(role);
  const base = `center-admin/centers/${centerId}/`;
  const [equipment, setEquipment] = useState<z.infer<typeof equipmentSchema>["items"]>([]);
  const [stations, setStations] = useState<z.infer<typeof stationsSchema>["items"]>([]);
  const [hours, setHours] = useState<z.infer<typeof hoursSchema>["items"]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [device, setDevice] = useState("");
  const [label, setLabel] = useState("");
  async function load(includeHours = true) {
    const [e, s, h] = await Promise.all([
      organizerRequest(base + "equipment/").then(equipmentSchema.parse),
      organizerRequest(base + "stations/").then(stationsSchema.parse),
      organizerRequest(base + "hours/").then(hoursSchema.parse),
    ]);
    setEquipment(e.items);
    setStations(s.items);
    if (includeHours) setHours(h.items);
  }
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      organizerRequest(base + "equipment/").then(equipmentSchema.parse),
      organizerRequest(base + "stations/").then(stationsSchema.parse),
      organizerRequest(base + "hours/").then(hoursSchema.parse),
    ])
      .then(([e, s, h]) => {
        if (active) {
          setEquipment(e.items);
          setStations(s.items);
          setHours(h.items);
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
  }, [base]);
  async function change(path: string, method: string, body?: unknown) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await organizerRequest(base + path, method, body);
      await load(path === "hours/");
      notify("تغییرات مرکز ذخیره شد.");
      setOpen(false);
      setCode("");
      setLabel("");
    } catch (e) {
      setError(e instanceof Error ? organizerErrorMessage(e) : "ذخیره انجام نشد.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function time(day: number, key: "opens" | "closes", value: string) {
    setHours((current) => {
      const other = current.filter((h) => h.weekday !== day);
      const h = current.find((h) => h.weekday === day) || {
        weekday: day,
        opens: "10:00",
        closes: "22:00",
        isPublic: true,
      };
      return [...other, { ...h, [key]: value }];
    });
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="review-eyebrow">فضای آماده برای رقابت</p>
          <h1>تجهیزات و ساعت کاری</h1>
          <p>ایستگاه‌ها، دستگاه‌ها و برنامه حضور مرکز.</p>
        </div>
        <Button
          disabled={!canEdit || busy || loading || !equipment.length}
          onClick={() => {
            setDevice(equipment[0]?.equipmentId || "");
            setOpen(true);
          }}
        >
          <Plus />
          ایستگاه جدید
        </Button>
      </div>
      {error && (
        <p role="alert" className="review-info text-destructive">
          {error}
        </p>
      )}
      {loading ? (
        <div role="status" className="review-empty">
          در حال دریافت تجهیزات…
        </div>
      ) : (
        <>
          <div className="equipment-list">
            {stations.map((station) => (
              <article key={station.stationId}>
                <Monitor />
                <div>
                  <h3>{station.code}</h3>
                  <p>{equipment.find((e) => e.equipmentId === station.equipmentId)?.label}</p>
                </div>
                <select
                  className="review-input"
                  aria-label={`وضعیت ${station.code}`}
                  disabled={!canEdit || busy}
                  value={station.state}
                  onChange={(e) =>
                    void change(`stations/${station.stationId}/`, "PATCH", {
                      state: e.target.value,
                    })
                  }
                >
                  <option value="active">فعال</option>
                  <option value="maintenance">در حال تعمیر</option>
                  <option value="disabled">غیرفعال</option>
                </select>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`حذف ${station.code}`}
                  disabled={!canEdit || busy}
                  onClick={() => {
                    if (confirm("ایستگاه حذف شود؟"))
                      void change(`stations/${station.stationId}/`, "DELETE");
                  }}
                >
                  <Trash2 />
                </Button>
              </article>
            ))}
            {!stations.length && (
              <div className="review-empty">
                ایستگاهی ثبت نشده است؛ ابتدا نوع تجهیز و سپس ایستگاه را اضافه کنید.
              </div>
            )}
          </div>
          <section className="settings-band">
            <h2>انواع تجهیزات</h2>
            <div className="equipment-list">
              {equipment.map((e) => (
                <article key={e.equipmentId}>
                  <Monitor />
                  <div>
                    <h3>{e.label}</h3>
                    <p>{e.isPublic ? "نمایش در پروفایل مرکز" : "فقط مدیریت مرکز"}</p>
                  </div>
                  <Button
                    variant="outline"
                    disabled={!canEdit || busy}
                    onClick={() =>
                      void change(`equipment/${e.equipmentId}/`, "PATCH", {
                        label: e.label,
                        isPublic: !e.isPublic,
                      })
                    }
                  >
                    تغییر نمایش
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`حذف تجهیز ${e.label}`}
                    disabled={
                      !canEdit || busy || stations.some((s) => s.equipmentId === e.equipmentId)
                    }
                    onClick={() => {
                      if (confirm("این نوع تجهیز حذف شود؟"))
                        void change(`equipment/${e.equipmentId}/`, "DELETE");
                    }}
                  >
                    <Trash2 />
                  </Button>
                </article>
              ))}
            </div>
            {canEdit && (
              <form
                className="review-form-grid mt-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  void change("equipment/", "POST", { label: label.trim(), isPublic: true });
                }}
              >
                <label>
                  <span>نوع تجهیز یا دستگاه</span>
                  <input value={label} required onChange={(e) => setLabel(e.target.value)} />
                </label>
                <Button disabled={busy || !label.trim()}>
                  <Plus />
                  افزودن تجهیز
                </Button>
              </form>
            )}
          </section>
          <div className="section-heading mt-8">
            <h2>
              <Clock size={18} />
              ساعت کاری · به وقت تهران
            </h2>
            <Button
              variant="outline"
              disabled={!canEdit || busy}
              onClick={() => void change("hours/", "PUT", hours)}
            >
              <Save />
              ذخیره برنامه
            </Button>
          </div>
          <div className="hours-list">
            {days.map((day) => {
              const h = hours.find((h) => h.weekday === day.id);
              return (
                <label key={day.id}>
                  <input
                    type="checkbox"
                    checked={!!h}
                    disabled={!canEdit || busy}
                    onChange={(e) =>
                      e.target.checked
                        ? setHours([
                            ...hours,
                            { weekday: day.id, opens: "10:00", closes: "22:00", isPublic: true },
                          ])
                        : setHours(hours.filter((h) => h.weekday !== day.id))
                    }
                  />
                  <strong>{day.label}</strong>
                  <input
                    type="time"
                    aria-label={`شروع ${day.label}`}
                    disabled={!canEdit || busy || !h}
                    value={h?.opens || ""}
                    onChange={(e) => time(day.id, "opens", e.target.value)}
                  />
                  <span>تا</span>
                  <input
                    type="time"
                    aria-label={`پایان ${day.label}`}
                    disabled={!canEdit || busy || !h}
                    value={h?.closes || ""}
                    onChange={(e) => time(day.id, "closes", e.target.value)}
                  />
                  {!h && <span>تعطیل</span>}
                </label>
              );
            })}
          </div>
        </>
      )}
      <Dialog
        open={open}
        onOpenChange={(v) => {
          if (!busy) setOpen(v);
        }}
      >
        <DialogContent className="review-dialog" dir="rtl">
          <DialogTitle>ایستگاه جدید</DialogTitle>
          <DialogDescription>برای هر دستگاه یک کد مشخص و نوع تجهیز انتخاب کنید.</DialogDescription>
          <div className="review-form-grid">
            <label>
              <span>کد یا نام ایستگاه</span>
              <input value={code} onChange={(e) => setCode(e.target.value)} />
            </label>
            <label>
              <span>نوع تجهیز</span>
              <select value={device} onChange={(e) => setDevice(e.target.value)}>
                {equipment.map((e) => (
                  <option key={e.equipmentId} value={e.equipmentId}>
                    {e.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {error && <p role="alert">{error}</p>}
          <Button
            disabled={busy || !device || !code.trim()}
            onClick={() =>
              void change("stations/", "POST", { code: code.trim(), equipmentId: device })
            }
          >
            افزودن ایستگاه
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
