import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { useEffect, useState, useRef } from "react";
import { Save, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { organizerRequest } from "@/lib/organizer-api";
import { PhotoManager } from "../photo-manager";
import { useReview } from "./review-context";
const fields = [
  ["name", "نام مرکز"],
  ["business_phone", "شماره تماس"],
  ["district", "محله"],
  ["display_address", "نشانی نمایشی"],
  ["street_address", "خیابان و پلاک"],
  ["address_locality", "شهر"],
  ["address_region", "استان"],
  ["postal_code", "کد پستی"],
  ["map_url", "پیوند نقشه"],
  ["summary", "خلاصه معرفی"],
  ["description", "درباره مرکز"],
] as const;
export function LiveCenterProfile() {
  const { centerId, role, refresh, notify } = useReview();
  const [profile, setProfile] = useState<Record<string, string | boolean | null>>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const canEdit = ["owner", "manager"].includes(role);
  useEffect(() => {
    let active = true;
    setProfile(undefined);
    setError("");
    organizerRequest(`center-admin/centers/${centerId}/`)
      .then((raw) => {
        if (active) setProfile(raw as Record<string, string | boolean | null>);
      })
      .catch((e) => {
        if (active) setError(organizerErrorMessage(e));
      });
    return () => {
      active = false;
    };
  }, [centerId]);
  async function save() {
    if (lock.current || !profile) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const payload: Record<string, string | boolean> = {};
      fields.forEach(([key]) => (payload[key] = String(profile[key] || "")));
      ["show_address", "show_phone", "show_map"].forEach((key) => (payload[key] = !!profile[key]));
      await organizerRequest(`center-admin/centers/${centerId}/`, "PATCH", payload);
      await refresh();
      notify("اطلاعات عمومی مرکز ذخیره شد.");
    } catch (e) {
      setError(e instanceof Error ? organizerErrorMessage(e) : "ذخیره انجام نشد.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="review-eyebrow">چهره مرکز شما در تورنو مچ</p>
          <h1>پروفایل مرکز</h1>
          <p>اطلاعات عمومی و تصاویر تأییدشده مرکز.</p>
        </div>
        <Button disabled={!canEdit || busy || !profile} onClick={() => void save()}>
          <Save />
          ذخیره اطلاعات
        </Button>
      </div>
      {error && (
        <p role="alert" className="review-info text-destructive">
          {error}
        </p>
      )}
      {!profile ? (
        <p role="status" className="review-empty">
          در حال دریافت اطلاعات مرکز…
        </p>
      ) : (
        <div className="profile-layout">
          <div className="review-form-grid">
            {fields.map(([key, label]) => (
              <label
                key={key}
                className={
                  ["summary", "description", "display_address"].includes(key) ? "col-span-full" : ""
                }
              >
                <span>{label}</span>
                {key === "description" ? (
                  <textarea
                    disabled={!canEdit || busy}
                    value={String(profile[key] || "")}
                    onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                  />
                ) : (
                  <input
                    disabled={!canEdit || busy}
                    value={String(profile[key] || "")}
                    onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                  />
                )}
              </label>
            ))}
            {[
              ["show_address", "نمایش آدرس"],
              ["show_phone", "نمایش شماره تماس"],
              ["show_map", "نمایش نقشه"],
            ].map(([key, label]) => (
              <label className="flex gap-2" key={key}>
                <input
                  type="checkbox"
                  disabled={!canEdit || busy}
                  checked={!!profile[key]}
                  onChange={(e) => setProfile({ ...profile, [key]: e.target.checked })}
                />
                {label}
              </label>
            ))}
          </div>
          <div>
            {profile.cover_image ? (
              <img
                className="profile-gallery"
                src={String(profile.cover_image)}
                alt={`تصویر ${profile.name}`}
              />
            ) : (
              <div className="profile-gallery flex items-center justify-center">
                <Building2 size={64} />
              </div>
            )}
            <PhotoManager centerId={centerId} canEdit={canEdit} />
          </div>
        </div>
      )}
    </>
  );
}
