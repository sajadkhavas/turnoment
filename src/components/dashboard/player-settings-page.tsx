import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Gamepad2,
  LockKeyhole,
  RotateCcw,
  Save,
  ShieldCheck,
  Swords,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { PageHeader, SectionCard } from "./dashboard-states";
import type {
  OptionalNotificationPreferences,
  PlayerSettings,
} from "@/lib/player-settings-contract";

export type SettingsMutationMessage = {
  tone: "success" | "error";
  text: string;
} | null;

type OptionalPreferenceKey = keyof OptionalNotificationPreferences;

const optionalRows: Array<{
  key: OptionalPreferenceKey;
  title: string;
  description: string;
  icon: LucideIcon;
}> = [
  {
    key: "tournament",
    title: "اعلان‌های تورنومنت",
    description: "ثبت‌نام، زمان‌بندی و تغییرات مهم تورنومنت‌هایی که به حساب تو مربوط‌اند.",
    icon: Trophy,
  },
  {
    key: "match",
    title: "اعلان‌های Match",
    description: "زمان Match، ثبت نتیجه و تغییرات مهم مرتبط با مسابقه‌های تو.",
    icon: Gamepad2,
  },
  {
    key: "challenge",
    title: "اعلان‌های چالش",
    description: "دعوت‌ها و تغییرات مهم چالش‌ها، بدون تغییر خودکار وضعیت خود چالش.",
    icon: Swords,
  },
];

function PreferenceRow({
  item,
  checked,
  disabled,
  onCheckedChange,
}: {
  item: (typeof optionalRows)[number];
  checked: boolean;
  disabled: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const Icon = item.icon;
  const controlId = `preference-${item.key}`;
  const descriptionId = `${controlId}-description`;

  return (
    <div className="flex items-start gap-2.5 border-b border-border/70 py-2.5 last:border-b-0">
      <span
        className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"
        aria-hidden="true"
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <label htmlFor={controlId} className="cursor-pointer text-xs font-black sm:text-sm">
          {item.title}
        </label>
        <p
          id={descriptionId}
          className="mt-0.5 line-clamp-2 text-[11px] leading-5 text-muted-foreground"
        >
          {item.description}
        </p>
      </div>
      <Switch
        id={controlId}
        dir="ltr"
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
        aria-describedby={descriptionId}
        aria-label={item.title}
        className="h-6 w-11 shrink-0 data-[state=checked]:bg-primary [&>span]:h-5 [&>span]:w-5 data-[state=checked]:[&>span]:translate-x-5"
      />
    </div>
  );
}

function RequiredNoticeRow({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="flex items-start gap-2.5 border-b border-border/70 py-2.5 last:border-b-0">
      <span
        className="grid size-8 shrink-0 place-items-center rounded-lg bg-success/10 text-success"
        aria-hidden="true"
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="text-xs font-black sm:text-sm">{title}</h3>
          <span className="inline-flex items-center gap-1 rounded-full border border-success/25 bg-success/10 px-1.5 py-0.5 text-[10px] font-black text-success">
            <CheckCircle2 className="size-3" aria-hidden="true" /> همیشه فعال
          </span>
        </div>
        <p className="mt-0.5 line-clamp-2 text-[11px] leading-5 text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}

function samePreferences(a: OptionalNotificationPreferences, b: OptionalNotificationPreferences) {
  return a.tournament === b.tournament && a.match === b.match && a.challenge === b.challenge;
}

export function PlayerSettingsPage({
  settings,
  saving,
  mutationMessage,
  onSave,
}: {
  settings: PlayerSettings;
  saving: boolean;
  mutationMessage: SettingsMutationMessage;
  onSave: (preferences: OptionalNotificationPreferences) => void;
}) {
  const [draft, setDraft] = useState<OptionalNotificationPreferences>({ ...settings.optional });

  useEffect(() => {
    setDraft({ ...settings.optional });
  }, [settings]);

  const dirty = useMemo(
    () => !samePreferences(draft, settings.optional),
    [draft, settings.optional],
  );

  const setPreference = (key: OptionalPreferenceKey, checked: boolean) => {
    setDraft((current) => ({ ...current, [key]: checked }));
  };

  const resetDraft = () => setDraft({ ...settings.optional });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!dirty || saving) return;
    onSave({ ...draft });
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="تنظیمات اعلان‌ها"
        action={
          <Link
            to="/dashboard/notifications"
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated px-3 text-[11px] font-bold transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <BellRing className="size-3.5" aria-hidden="true" />
            صندوق اعلان‌ها
          </Link>
        }
      />

      {mutationMessage ? (
        <div
          role={mutationMessage.tone === "error" ? "alert" : "status"}
          aria-live={mutationMessage.tone === "error" ? "assertive" : "polite"}
          className={`rounded-lg border px-3 py-2 text-[11px] font-bold leading-5 ${
            mutationMessage.tone === "success"
              ? "border-success/35 bg-success/10 text-success"
              : "border-destructive/35 bg-destructive/10 text-destructive"
          }`}
        >
          {mutationMessage.text}
        </div>
      ) : null}

      <form onSubmit={submit} className="space-y-4" aria-label="تنظیمات اعلان‌های بازیکن">
        <SectionCard title="اعلان‌های رقابتی اختیاری">
          <p className="mb-1 text-[11px] leading-5 text-muted-foreground">
            هر موضوع را مستقل روشن یا خاموش کن؛ فقط روی اعلان‌های اختیاری آینده اثر دارد.
          </p>
          {optionalRows.map((item) => (
            <PreferenceRow
              key={item.key}
              item={item}
              checked={draft[item.key]}
              disabled={saving}
              onCheckedChange={(checked) => setPreference(item.key, checked)}
            />
          ))}
        </SectionCard>

        <SectionCard title="اعلان‌های ضروری">
          <p className="mb-1 text-[11px] leading-5 text-muted-foreground">
            پیام‌های امنیت حساب و اطلاع‌رسانی‌های ضروری سامانه خاموش نمی‌شوند.
          </p>
          <RequiredNoticeRow
            title="حساب و امنیت"
            description="هشدارهای ورود، امنیت حساب و تغییرات مهم هویتی که باید به خود بازیکن برسند."
            icon={LockKeyhole}
          />
          <RequiredNoticeRow
            title="پیام‌های ضروری سامانه"
            description="اطلاع‌رسانی‌های ضروری عملیاتی یا سیاستی که برای استفاده امن و درست از پلتفرم لازم‌اند."
            icon={ShieldCheck}
          />
        </SectionCard>

        <div className="tile flex flex-wrap items-center justify-between gap-2 p-3">
          <p className="min-w-0 text-[11px] text-muted-foreground" aria-live="polite">
            {dirty ? "تغییر ذخیره‌نشده داری." : "انتخاب‌ها با آخرین نسخه ثبت‌شده هماهنگ‌اند."}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={resetDraft}
              disabled={!dirty || saving}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated px-3 text-[11px] font-bold text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              بازگردانی
            </button>
            <button
              type="submit"
              disabled={!dirty || saving}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 text-[11px] font-bold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save className="size-3" aria-hidden="true" />
              {saving ? "در حال ذخیره..." : "ذخیره"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function SkeletonBar({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-elevated ${className}`} />;
}

export function PlayerSettingsSkeleton() {
  return (
    <div
      className="space-y-5"
      aria-busy="true"
      aria-live="polite"
      aria-label="در حال بارگذاری تنظیمات"
    >
      <SkeletonBar className="h-36 w-full" />
      <SkeletonBar className="h-72 w-full" />
      <SkeletonBar className="h-56 w-full" />
      <SkeletonBar className="h-28 w-full" />
    </div>
  );
}

export function PlayerSettingsErrorState() {
  return (
    <div
      className="grid place-items-center rounded-2xl border border-border bg-card p-8 text-center sm:p-10"
      role="alert"
    >
      <AlertTriangle className="h-8 w-8 text-warning" aria-hidden="true" />
      <h1 className="mt-4 text-base font-black">تنظیمات بارگذاری نشد</h1>
      <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
        دریافت آخرین تنظیمات انجام نشد. دوباره تلاش کن؛ انتخابی بدون تأیید ذخیره نمی‌شود.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        تلاش دوباره
      </button>
    </div>
  );
}

