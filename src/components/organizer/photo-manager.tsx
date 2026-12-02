import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, RefreshCw, ShieldCheck, Trash2, UploadCloud } from "lucide-react";
import { organizerRequest } from "@/lib/organizer-api";
import {
  moderatedPhotoListSchema,
  moderatedPhotoSchema,
  photoPurposeLabels,
  photoStateLabels,
  validatePhotoFile,
  type ModeratedPhoto,
} from "@/lib/moderated-photos";

const input = "w-full rounded-xl border border-border bg-background p-3 text-sm";
export function PhotoManager({
  centerId,
  canEdit = true,
  onAvatarChange,
}: {
  centerId?: string;
  canEdit?: boolean;
  onAvatarChange?: (url: string) => void;
}) {
  const [items, setItems] = useState<ModeratedPhoto[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [purpose, setPurpose] = useState(centerId ? "gallery" : "avatar");
  const [position, setPosition] = useState(0);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);
  const lock = useRef(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const path = centerId ? `center-admin/centers/${centerId}/photos/` : "me/avatar/";
  useEffect(() => {
    let active = true;
    if (!canEdit) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    organizerRequest(path)
      .then((raw) => {
        const data = moderatedPhotoListSchema.parse(raw);
        if (active) {
          setItems(data.items);
          if (!centerId)
            onAvatarChange?.(data.items.find((p) => p.state === "approved")?.previewUrl || "");
        }
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? organizerErrorMessage(e) : "دریافت تصاویر انجام نشد.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [path, canEdit, reload, centerId, onAvatarChange]);
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const run = async (work: () => Promise<void>) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await work();
      setReload((n) => n + 1);
    } catch (e) {
      setError(e instanceof Error ? organizerErrorMessage(e) : "عملیات تصویر انجام نشد.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  if (!canEdit)
    return (
      <p className="text-sm text-muted-foreground">
        مدیریت تصاویر فقط برای مالک و مدیر مرکز فعال است.
      </p>
    );
  return (
    <section className="space-y-5 rounded-2xl border border-border bg-card p-5" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-bold">
            <Camera className="text-primary" size={20} />
            {centerId ? "تصاویر گیم‌نت" : "عکس پروفایل بازیکن"}
          </h2>
          <p className="mt-2 text-xs leading-7 text-muted-foreground">
            عکس جدید پس از تأیید مدیریت منتشر می‌شود. تا آن زمان عکس تأییدشده قبلی نمایش داده
            می‌شود.
          </p>
        </div>
        <button
          type="button"
          disabled={busy || loading}
          onClick={() => setReload((n) => n + 1)}
          className="flex items-center gap-2 rounded-xl border border-border p-3 text-xs disabled:opacity-40"
        >
          <RefreshCw size={14} /> بررسی وضعیت
        </button>
      </div>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const problem = validatePhotoFile(file);
          if (problem) {
            setError(problem);
            return;
          }
          void run(async () => {
            const data = new FormData();
            data.set("file", file!);
            data.set("purpose", purpose);
            data.set("position", String(purpose === "gallery" ? position : 0));
            const saved = moderatedPhotoSchema.parse(await organizerRequest(path, "POST", data));
            setFile(null);
            if (fileInput.current) fileInput.current.value = "";
            setMessage(
              saved.state === "approved"
                ? `${photoPurposeLabels[saved.purpose]} منتشر شد.`
                : `${photoPurposeLabels[saved.purpose]} ارسال شد و در انتظار تأیید مدیریت است.`,
            );
          });
        }}
      >
        {centerId && (
          <>
            <label className="space-y-2 text-sm">
              <span>کاربرد عکس</span>
              <select
                className={input}
                value={purpose}
                disabled={busy}
                onChange={(e) => setPurpose(e.target.value)}
              >
                <option value="gallery">گالری گیم‌نت</option>
                <option value="cover">تصویر اصلی گیم‌نت (کارت و بالای صفحه)</option>
              </select>
            </label>
            <p className="text-sm leading-7 text-muted-foreground sm:col-span-2">
              {purpose === "cover"
                ? "این عکس پس از تأیید مدیریت، روی کارت مرکز و بالای صفحهٔ عمومی نمایش داده می‌شود."
                : "این عکس پس از تأیید مدیریت، در گالری داخل صفحهٔ مرکز نمایش داده می‌شود و عکس کارت را تغییر نمی‌دهد."}
            </p>
            {purpose === "gallery" && (
              <label className="space-y-2 text-sm">
                <span>جایگاه گالری</span>
                <select
                  className={input}
                  disabled={busy}
                  value={position}
                  onChange={(e) => setPosition(Number(e.target.value))}
                >
                  {Array.from({ length: 8 }, (_, i) => (
                    <option value={i} key={i}>
                      عکس {(i + 1).toLocaleString("fa-IR")}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </>
        )}
        <label className="flex cursor-pointer flex-col items-center gap-3 rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-6 sm:col-span-2">
          <ImagePlus className="text-primary" size={30} />
          <span className="text-sm font-bold">انتخاب عکس از دستگاه</span>
          <span className="text-center text-xs leading-6 text-muted-foreground">
            PNG / JPEG / WebP · حداکثر ۵ مگابایت و ۲۰ مگاپیکسل · بدون انیمیشن
          </span>
          <input
            ref={fileInput}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={busy}
            className="max-w-full text-xs"
            onChange={(e) => {
              const next = e.target.files?.[0] || null;
              const problem = validatePhotoFile(next);
              setError(problem || "");
              setFile(problem ? null : next);
            }}
          />
        </label>
        {preview && (
          <div className="sm:col-span-2">
            <img
              src={preview}
              alt="پیش‌نمایش محلی عکس انتخاب‌شده"
              className="max-h-56 w-full rounded-xl bg-background object-contain"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              این پیش‌نمایش هنوز آپلود یا منتشر نشده است.
            </p>
          </div>
        )}
        <button
          className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground disabled:opacity-40"
          disabled={busy || !file}
        >
          <UploadCloud size={17} />
          {busy ? "در حال ثبت…" : "ارسال برای تأیید مدیریت"}
        </button>
      </form>
      {error && (
        <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="rounded-xl border border-primary/30 p-3 text-sm">
          {message}
        </p>
      )}
      {loading && (
        <p role="status" className="text-sm text-muted-foreground">
          در حال دریافت تصاویر…
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {items
          .filter((p) => !["withdrawn", "superseded"].includes(p.state))
          .map((p) => (
            <article key={p.id} className="space-y-3 rounded-xl border border-border p-3">
              {p.previewUrl && (
                <img
                  src={p.previewUrl}
                  alt={photoPurposeLabels[p.purpose]}
                  className="h-40 w-full rounded-lg bg-background object-contain"
                  loading="lazy"
                />
              )}
              <p className="text-sm font-bold">
                {photoPurposeLabels[p.purpose]}{" "}
                {p.purpose === "gallery"
                  ? `· جایگاه ${(p.position + 1).toLocaleString("fa-IR")}`
                  : ""}
              </p>
              <p className="text-xs text-primary">{photoStateLabels[p.state]}</p>
              {p.reviewNote && (
                <p className="text-xs leading-7 text-muted-foreground">
                  نظر مدیریت: {p.reviewNote}
                </p>
              )}
              {["pending", "approved"].includes(p.state) && (
                <button
                  type="button"
                  className="flex items-center gap-2 text-xs text-destructive disabled:opacity-40"
                  disabled={busy}
                  onClick={() => {
                    if (
                      window.confirm(
                        "این عکس حذف شود؟ در صورت انتشار، نمایش عمومی آن هم قطع می‌شود.",
                      )
                    )
                      void run(async () => {
                        await organizerRequest(`media/photos/${p.id}/`, "DELETE");
                        setMessage("تصویر حذف شد.");
                      });
                  }}
                >
                  <Trash2 size={14} /> حذف عکس
                </button>
              )}
            </article>
          ))}
      </div>
      {!loading && !items.some((p) => !["withdrawn", "superseded"].includes(p.state)) && (
        <p className="py-4 text-center text-sm text-muted-foreground">
          هنوز عکسی برای بررسی ارسال نکرده‌ای.
        </p>
      )}
      <p className="flex items-start gap-2 text-xs leading-7 text-muted-foreground">
        <ShieldCheck size={17} className="mt-1 shrink-0 text-primary" />
        فایل در بک‌اند بررسی، بازسازی و بهینه می‌شود؛ اطلاعات اضافی عکس حذف می‌شوند. عکس ردشده عمومی
        نیست. برای جایگزینی، همان کاربرد و جایگاه را انتخاب کن.
      </p>
    </section>
  );
}

