import { PhotoManager } from "@/components/organizer/photo-manager";
import { getDataAdapterMode } from "@/lib/data-adapter";
import { useState, type FormEvent } from "react";
import {
  AtSign,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Save,
} from "lucide-react";
import type { AuthenticatedPlayer } from "@/lib/login-auth-contract";
import {
  playerToProfileDraft,
  validatePlayerProfileDraft,
  type PlayerProfileDraft,
  type PlayerProfileFieldErrors,
  type PlayerProfileRepository,
} from "@/lib/player-profile-contract";
import { toPersianDigits } from "@/lib/format";

type Notice = { tone: "success" | "error"; text: string } | null;

function formatPhone(phone: string) {
  const match = /^\+98(9\d{9})$/.exec(phone);
  if (!match) return phone;
  const local = `0${match[1]}`;
  return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
}

function formatJoinedAt(value: string) {
  try {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", { dateStyle: "medium" }).format(
      new Date(value),
    );
  } catch {
    return value;
  }
}

function initials(player: AuthenticatedPlayer) {
  const source = player.profile.display_name.trim() || player.profile.gamer_tag?.trim() || "بازیکن";
  return Array.from(source).slice(0, 2).join("").toUpperCase();
}

function sameDraft(a: PlayerProfileDraft, b: PlayerProfileDraft) {
  return (
    a.gamerTag === b.gamerTag &&
    a.displayName === b.displayName &&
    a.city === b.city &&
    a.bio === b.bio &&
    a.interviewOptIn === b.interviewOptIn
  );
}

function FieldMessage({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p
      id={id}
      className="mt-1.5 flex items-start gap-1.5 text-[11px] font-bold leading-5 text-destructive"
      role="alert"
    >
      <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

const inputClass =
  "mt-1.5 h-9 w-full rounded-lg border border-border bg-elevated px-2.5 text-xs text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60";

export function PlayerProfilePage({
  initialPlayer,
  repository,
  onSessionExpired,
  setupDestination,
}: {
  initialPlayer: AuthenticatedPlayer;
  repository: PlayerProfileRepository;
  onSessionExpired: () => void;
  setupDestination?: string;
}) {
  const [avatarUrl, setAvatarUrl] = useState(initialPlayer.profile.avatar_key);
  const initialDraft = playerToProfileDraft(initialPlayer);
  const [currentPlayer, setCurrentPlayer] = useState(initialPlayer);
  const [baseline, setBaseline] = useState(initialDraft);
  const [draft, setDraft] = useState(initialDraft);
  const [fieldErrors, setFieldErrors] = useState<PlayerProfileFieldErrors>({});
  const [notice, setNotice] = useState<Notice>(null);
  const [saving, setSaving] = useState(false);
  const dirty = !sameDraft(draft, baseline) || currentPlayer.profile.public_username === null;

  const setField = <K extends keyof PlayerProfileDraft>(key: K, value: PlayerProfileDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
    setNotice(null);
  };

  const reset = () => {
    setDraft(baseline);
    setFieldErrors({});
    setNotice(null);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || !dirty) return;

    if (!draft.gamerTag.trim() || !draft.displayName.trim()) {
      setFieldErrors({
        gamerTag: draft.gamerTag.trim() ? undefined : "لقب بازیکن را وارد کن.",
        displayName: draft.displayName.trim() ? undefined : "نام نمایشی را وارد کن.",
      });
      return;
    }
    const validation = validatePlayerProfileDraft(draft);
    if (!validation.valid) {
      setFieldErrors(validation.fieldErrors);
      setNotice({ tone: "error", text: "موارد مشخص‌شده را اصلاح کن و دوباره ذخیره بزن." });
      return;
    }

    setSaving(true);
    setFieldErrors({});
    setNotice(null);

    try {
      const result = await repository.updateProfile(validation.command);
      if (result.outcome === "saved") {
        if (result.profile.public_username && (setupDestination || currentPlayer.profile.public_username === null)) {
          window.location.replace(setupDestination || "/dashboard/profile");
          return;
        }
        const nextPlayer = { ...currentPlayer, profile: result.profile };
        const nextDraft = playerToProfileDraft(nextPlayer);
        setCurrentPlayer(nextPlayer);
        setDraft(nextDraft);
        setBaseline(nextDraft);
        setNotice({ tone: "success", text: "تغییرات پروفایل ذخیره شد." });
        return;
      }

      if (result.outcome === "session_expired") {
        setNotice({ tone: "error", text: result.message });
        onSessionExpired();
        return;
      }

      setFieldErrors(result.fieldErrors);
      setNotice({ tone: "error", text: result.message });
    } catch {
      setNotice({ tone: "error", text: "ذخیره تغییرات انجام نشد. دوباره تلاش کن." });
    } finally {
      setSaving(false);
    }
  };

  const displayName =
    currentPlayer.profile.display_name.trim() ||
    currentPlayer.profile.gamer_tag?.trim() ||
    "بازیکن تورنومنت";

  return (
    <div className="space-y-4 pb-6">
      <header className="tile flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/25 bg-primary/10 text-sm font-black text-primary"
            aria-hidden="true"
          >
            {avatarUrl.startsWith("/api/v1/media/photos/") ? <img src={avatarUrl} alt="عکس تأییدشده پروفایل" className="h-full w-full rounded-xl object-cover" /> : initials(currentPlayer)}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-black sm:text-base">پروفایل بازیکن</h1>
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
              اطلاعات رقابتی و معرفی بازیکن
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-success/25 bg-success/10 px-2.5 py-1 text-[10px] font-black text-success">
          <CheckCircle2 className="size-3" aria-hidden="true" />
          حساب فعال
        </div>
      </header>
        {setupDestination && <section className="tile p-3">{currentPlayer.profile.gamer_tag ? (
          <a href={setupDestination} className="font-bold text-primary">ادامه</a>
        ) : <p>شماره‌ات تأیید شد. برای ادامه نام کاربری‌ات را ذخیره کن.</p>}</section>}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.75fr)]">
        <section aria-labelledby="profile-edit-title" className="tile p-3.5">
          <h2 id="profile-edit-title" className="flex items-center gap-2 text-[13px] font-bold">
            <span aria-hidden="true" className="h-3.5 w-1 rounded-full bg-gradient-brand" />
            اطلاعات قابل ویرایش
          </h2>

          {notice ? (
            <div
              className={`mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-[11px] font-bold leading-5 ${
                notice.tone === "success"
                  ? "border-success/30 bg-success/10 text-success"
                  : "border-destructive/30 bg-destructive/10 text-destructive"
              }`}
              role={notice.tone === "error" ? "alert" : "status"}
              aria-live="polite"
            >
              {notice.tone === "success" ? (
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{notice.text}</span>
            </div>
          ) : null}

          <form className="mt-3 space-y-3.5" onSubmit={submit} noValidate>
            <div className="grid gap-3.5 md:grid-cols-2">
              <div>
                <label htmlFor="profile-display-name" className="text-[11px] font-black">
                  نام نمایشی
                </label>
                <input
                  id="profile-display-name"
                  value={draft.displayName}
                  onChange={(event) => setField("displayName", event.target.value)}
                  maxLength={80}
                  autoComplete="nickname"
                  aria-describedby={
                    fieldErrors.displayName ? "profile-display-name-error" : undefined
                  }
                  aria-invalid={Boolean(fieldErrors.displayName)}
                  className={inputClass}
                  placeholder="مثلاً سجاد"
                />
                <FieldMessage id="profile-display-name-error" message={fieldErrors.displayName} />
              </div>

              <div>
                <label htmlFor="profile-gamer-tag" className="text-[11px] font-black">
                  شناسه بازیکن
                </label>
                <p
                  id="profile-gamer-tag-help"
                  className="mt-0.5 text-[10px] leading-4 text-muted-foreground"
                >
                  ۳ تا ۲۴ کاراکتر؛ حروف لاتین، عدد، نقطه، خط تیره یا زیرخط.
                </p>
                <div className="relative">
                  <AtSign
                    className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id="profile-gamer-tag" required={Boolean(setupDestination)}
                    value={draft.gamerTag}
                    onChange={(event) => setField("gamerTag", event.target.value)}
                    maxLength={24}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    dir="ltr"
                    aria-describedby={`profile-gamer-tag-help${fieldErrors.gamerTag ? " profile-gamer-tag-error" : ""}`}
                    aria-invalid={Boolean(fieldErrors.gamerTag)}
                    className={`${inputClass} pl-8 text-left font-mono-num`}
                    placeholder="sajadx"
                  />
                </div>
                <FieldMessage id="profile-gamer-tag-error" message={fieldErrors.gamerTag} />
              </div>

              <div>
                <label htmlFor="profile-city" className="text-[11px] font-black">
                  شهر
                </label>
                <p
                  id="profile-city-help"
                  className="mt-0.5 text-[10px] leading-4 text-muted-foreground"
                >
                  شهری که در پروفایل بازیکن نمایش داده شود.
                </p>
                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id="profile-city"
                    value={draft.city}
                    onChange={(event) => setField("city", event.target.value)}
                    maxLength={80}
                    autoComplete="address-level2"
                    aria-describedby={`profile-city-help${fieldErrors.city ? " profile-city-error" : ""}`}
                    aria-invalid={Boolean(fieldErrors.city)}
                    className={`${inputClass} pl-8`}
                    placeholder="مثلاً کرج"
                  />
                </div>
                <FieldMessage id="profile-city-error" message={fieldErrors.city} />
              </div>

              <div className="rounded-lg border border-border bg-elevated/60 p-2.5 md:self-end">
                <label
                  htmlFor="profile-interview"
                  className="flex cursor-pointer items-start gap-2"
                >
                  <input
                    id="profile-interview"
                    type="checkbox"
                    checked={draft.interviewOptIn}
                    onChange={(event) => setField("interviewOptIn", event.target.checked)}
                    className="mt-0.5 size-3.5 shrink-0 accent-primary"
                  />
                  <span className="min-w-0">
                    <span className="block text-[11px] font-black">
                      ارتباط برای گفت‌وگو و معرفی بازیکنان
                    </span>
                    <span className="mt-0.5 block text-[10px] leading-4 text-muted-foreground">
                      اجازه می‌دهی برای گفت‌وگوها و معرفی بازیکنان با تو در ارتباط باشیم.
                    </span>
                  </span>
                </label>
                <FieldMessage id="profile-interview-error" message={fieldErrors.interviewOptIn} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="profile-bio" className="text-[11px] font-black">
                  معرفی کوتاه
                </label>
                <span
                  className="font-mono-num text-[10px] text-muted-foreground"
                  aria-hidden="true"
                >
                  {toPersianDigits(draft.bio.length)} / {toPersianDigits(280)}
                </span>
              </div>
              <p
                id="profile-bio-help"
                className="mt-0.5 text-[10px] leading-4 text-muted-foreground"
              >
                چند جمله درباره سبک بازی و تجربه رقابتی‌ات.
              </p>
              <textarea
                id="profile-bio"
                value={draft.bio}
                onChange={(event) => setField("bio", event.target.value)}
                maxLength={280}
                rows={4}
                aria-describedby={`profile-bio-help${fieldErrors.bio ? " profile-bio-error" : ""}`}
                aria-invalid={Boolean(fieldErrors.bio)}
                className={`${inputClass} h-auto min-h-20 resize-y py-2 leading-6`}
                placeholder="مثلاً بازیکن رقابتی EA FC و علاقه‌مند به تورنومنت‌های حضوری..."
              />
              <FieldMessage id="profile-bio-error" message={fieldErrors.bio} />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-1.5 border-t border-border pt-3">
              <button
                type="button"
                onClick={reset}
                disabled={!dirty || saving}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-elevated px-3 text-[11px] font-black transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-45"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                بازگردانی
              </button>
              <p className="text-xs text-muted-foreground">
                با ذخیرهٔ نام نمایشی و لقب بازی، پروفایل عمومی می‌شود. شماره و ایمیل نمایش داده نمی‌شوند.
              </p>
              <button
                type="submit"
                disabled={!dirty || saving}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-[11px] font-black text-primary-foreground transition hover:glow-violet-strong disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="size-3.5" aria-hidden="true" />
                )}
                {saving ? "در حال ذخیره..." : "ذخیره تغییرات"}
              </button>
            </div>
          </form>
        </section>

        <aside className="space-y-4">
          <section aria-labelledby="account-identity-title" className="tile p-3">
            <h2
              id="account-identity-title"
              className="flex items-center gap-2 text-[13px] font-bold"
            >
              <span aria-hidden="true" className="h-3.5 w-1 rounded-full bg-gradient-brand" />
              اطلاعات حساب
            </h2>

            <dl className="mt-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-elevated/60 px-2.5 py-1.5">
                <dt className="flex shrink-0 items-center gap-1.5 text-[10px] font-bold text-muted-foreground">
                  <Phone className="size-3" aria-hidden="true" /> شماره ورود
                </dt>
                <dd className="font-mono-num min-w-0 truncate text-[11px] font-black" dir="ltr">
                  {formatPhone(currentPlayer.phone)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-elevated/60 px-2.5 py-1.5">
                <dt className="flex shrink-0 items-center gap-1.5 text-[10px] font-bold text-muted-foreground">
                  <Mail className="size-3" aria-hidden="true" /> ایمیل
                </dt>
                <dd
                  className="min-w-0 truncate text-[11px] font-black"
                  dir={currentPlayer.email ? "ltr" : undefined}
                >
                  {currentPlayer.email || "ثبت نشده"}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-elevated/60 px-2.5 py-1.5">
                <dt className="flex shrink-0 items-center gap-1.5 text-[10px] font-bold text-muted-foreground">
                  <CalendarDays className="size-3" aria-hidden="true" /> عضویت از
                </dt>
                <dd className="min-w-0 truncate text-[11px] font-black">
                  {formatJoinedAt(currentPlayer.date_joined)}
                </dd>
              </div>
            </dl>

            <p className="mt-2 rounded-lg border border-primary/20 bg-primary/8 px-2.5 py-1.5 text-[10px] leading-4 text-muted-foreground">
              شماره موبایل، ایمیل و اطلاعات ورود از این صفحه تغییر نمی‌کنند.
            </p>
          </section>

          <section aria-labelledby="profile-preview-title" className="tile p-3">
            <h2
              id="profile-preview-title"
              className="flex items-center gap-2 text-[13px] font-bold"
            >
              <span aria-hidden="true" className="h-3.5 w-1 rounded-full bg-gradient-brand" />
              نمای فعلی پروفایل
            </h2>
            <div className="mt-2.5 rounded-lg border border-border bg-elevated/60 p-2.5">
              <p className="truncate text-xs font-black">{displayName}</p>
              <p
                className="mt-0.5 truncate font-mono-num text-[11px] font-bold text-primary"
                dir="ltr"
              >
                {currentPlayer.profile.gamer_tag
                  ? `@${currentPlayer.profile.gamer_tag}`
                  : "شناسه بازیکن ثبت نشده"}
              </p>
              {currentPlayer.profile.city ? (
                <p className="mt-1.5 flex items-center gap-1 text-[10px] text-muted-foreground">
                  <MapPin className="size-3" aria-hidden="true" /> {currentPlayer.profile.city}
                </p>
              ) : null}
              {currentPlayer.profile.bio ? (
                <p className="mt-1.5 line-clamp-3 text-[11px] leading-5 text-muted-foreground">
                  {currentPlayer.profile.bio}
                </p>
              ) : (
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  هنوز معرفی کوتاهی ثبت نشده است.
                </p>
              )}
            </div>
          </section>
        </aside>
      </div>
      {getDataAdapterMode() === "api" && <PhotoManager onAvatarChange={setAvatarUrl} />}
    </div>
  );
}

export function PlayerProfileSkeleton() {
  return (
    <div className="space-y-5" aria-label="در حال آماده‌سازی پروفایل" aria-busy="true">
      <div className="h-36 animate-pulse rounded-3xl border border-border bg-card" />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.75fr)]">
        <div className="h-[620px] animate-pulse rounded-3xl border border-border bg-card" />
        <div className="h-[420px] animate-pulse rounded-3xl border border-border bg-card" />
      </div>
    </div>
  );
}

export function PlayerProfileErrorState() {
  return (
    <section
      className="rounded-3xl border border-destructive/25 bg-destructive/8 p-6 text-center"
      role="alert"
    >
      <CircleAlert className="mx-auto h-8 w-8 text-destructive" aria-hidden="true" />
      <h1 className="mt-3 text-lg font-black">نمایش پروفایل انجام نشد</h1>
      <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-muted-foreground">
        اطلاعات پروفایل در این لحظه قابل نمایش نیست. دوباره صفحه را باز کن.
      </p>
      <a
        href="/dashboard/profile"
        className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-xs font-black text-primary-foreground"
      >
        تلاش دوباره
      </a>
    </section>
  );
}

