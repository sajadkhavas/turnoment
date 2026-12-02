import { organizerErrorMessage } from "@/lib/organizer-error-message";
import {
  jalaliToISO,
  isoToJalaliInput,
  parseMoney,
  normalizeDigits,
} from "@/lib/organizer-review/rules";
import { PhotoManager } from "./photo-manager";
import { Link } from "@tanstack/react-router";
import { TournamentParticipants } from "./tournament-participants";
import { participantsSchema } from "@/lib/organizer-bracket-contract";
import {
  LayoutDashboard,
  Trophy,
  Wallet,
  Building2,
  Monitor,
  Users,
  Plus,
  Search,
  Activity,
} from "lucide-react";
import { CenterOverview, CenterFinance } from "./center-overview";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { z } from "zod";
import { OrganizerBracket } from "./organizer-bracket";
import {
  organizerRequest,
  tournamentListSchema,
  type OrganizerTournament,
  type Receipt,
} from "@/lib/organizer-api";

const inputClass = "w-full rounded-xl border border-border bg-background p-3 text-sm";
const buttonClass =
  "rounded-xl bg-primary px-4 py-3 font-bold text-primary-foreground disabled:opacity-50";
const money = (n: number) => `${n.toLocaleString("fa-IR")} تومان`;
const labels: Record<string, string> = {
  unpaid: "در انتظار پرداخت",
  review: "در انتظار بررسی",
  paid: "تأیید شده",
  rejected: "رد شده",
  approved: "تأیید شده",
  received: "دریافت توسط بازیکن تأیید شد",
  disputed: "بازیکن اعتراض دارد",
  registration_open: "ثبت‌نام باز",
  registration_closed: "ثبت‌نام بسته",
  check_in: "حضور بازیکنان",
  in_progress: "در حال برگزاری",
  completed: "پایان‌یافته",
  cancelled: "لغو شده",
  upcoming: "آینده",
  filling: "در حال تکمیل",
  owner: "مالک",
  manager: "مدیر",
  staff: "همکار",
};
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2 text-sm">
      <span>{label}</span>
      {children}
    </label>
  );
}
function text(data: FormData, key: string) {
  return String(data.get(key) ?? "");
}
function localISO(value: string) {
  return jalaliToISO(value);
}
function toLocalInput(value: string | null) {
  return isoToJalaliInput(value);
}

export function ReceiptCard({ receipt }: { receipt: Receipt }) {
  return (
    <div className="space-y-2 rounded-xl border border-border p-3 text-sm">
      <p>
        {receipt.kind === "commission" ? "سهم پلتفرم" : `جایزه رتبه ${receipt.place}`} —{" "}
        {money(receipt.amount)}
      </p>
      <p>
        وضعیت بررسی: {labels[receipt.state]} / پاسخ بازیکن:{" "}
        {labels[receipt.playerResponse] || "هنوز ثبت نشده"}
      </p>
      <p>
        شماره پیگیری: <span dir="ltr">{receipt.bankReference}</span>
      </p>
      {receipt.reviewNote && <p>نظر مدیریت: {receipt.reviewNote}</p>}
      {receipt.followupNote && <p>پیگیری مدیریت: {receipt.followupNote}</p>}
      {receipt.playerNote && <p>توضیح بازیکن: {receipt.playerNote}</p>}
      <a
        className="text-primary underline"
        href={receipt.imageUrl}
        target="_blank"
        rel="noreferrer"
      >
        مشاهده رسید بانکی
      </a>
    </div>
  );
}

export function CenterPanel() {
  const [centers, setCenters] = useState<{ id: string; name: string; role: string }[]>([]);
  const [center, setCenter] = useState("");
  const [instructions, setInstructions] = useState("");
  const [events, setEvents] = useState<OrganizerTournament[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [tab, setTab] = useState("overview");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const actionLock = useRef(false);
  const selectedCenter = useRef(center);
  selectedCenter.current = center;
  useEffect(() => {
    let active = true;
    organizerRequest("me/centers/")
      .then((raw) => {
        const data = z
          .object({
            items: z.array(z.object({ id: z.string(), name: z.string(), role: z.string() })),
            paymentInstructions: z.string(),
          })
          .parse(raw);
        if (active) {
          setCenters(data.items);
          setCenter(data.items[0]?.id || "");
          setInstructions(data.paymentInstructions);
        }
      })
      .catch((e) => {
        if (active) {
          setError(String(organizerErrorMessage(e)));
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    let active = true;
    setEvents([]);
    setError("");
    setLoading(true);
    if (center)
      organizerRequest(`center-admin/centers/${center}/tournaments/`)
        .then((raw) => {
          if (active) {
            setEvents(tournamentListSchema.parse(raw).items);
            setLoading(false);
          }
        })
        .catch((e) => {
          if (active) {
            setError(String(organizerErrorMessage(e)));
            setLoading(false);
          }
        });
    return () => {
      active = false;
    };
  }, [center]);
  const act = async (action: () => Promise<unknown>) => {
    if (actionLock.current) return;
    actionLock.current = true;
    const actionCenter = center;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
      const refreshed = tournamentListSchema.parse(
        await organizerRequest(`center-admin/centers/${actionCenter}/tournaments/`),
      ).items;
      if (selectedCenter.current === actionCenter) {
        setEvents(refreshed);
        setMessage("عملیات با موفقیت ثبت شد.");
      }
    } catch (e) {
      if (selectedCenter.current === actionCenter)
        setError(e instanceof Error ? organizerErrorMessage(e) : "ثبت انجام نشد.");
    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  };
  const role = centers.find((c) => c.id === center)?.role;
  const canEdit = role === "owner" || role === "manager";
  return (
    <section dir="rtl" className="space-y-6">
      <header className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-bl from-primary/15 via-card to-card p-6 sm:p-8">
        <div
          className="absolute -left-12 -top-16 h-56 w-56 rounded-full border-[28px] border-primary/5"
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs text-primary">
              <Activity size={15} /> فضای مدیریت برگزارکننده
            </p>
            <h1 className="text-2xl font-black sm:text-3xl">
              {centers.find((c) => c.id === center)?.name || "پنل گیم‌نت"}
            </h1>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              از آماده‌سازی مرکز تا آخرین بازی؛ کارهای مسابقه را از اینجا دنبال کن.
            </p>
          </div>
          {canEdit && (
            <button
              className={buttonClass + " flex items-center gap-2"}
              onClick={() => {
                setTab("tournaments");
                setCreating(true);
              }}
            >
              <Plus size={17} /> ساخت مسابقه
            </button>
          )}
        </div>
      </header>
      {error && (
        <p role="alert" className="rounded-xl bg-destructive/10 p-4 text-destructive">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="rounded-xl border border-primary p-4">
          {message}
        </p>
      )}
      {!centers.length && !error && (
        <p>
          هنوز مرکز فعالی به حساب تو متصل نشده است. پس از بررسی درخواست میزبانی، مدیریت دسترسی مالک
          را فعال می‌کند.
        </p>
      )}
      {centers.length > 0 && (
        <>
          <Field label="مرکز">
            <select
              className={inputClass}
              disabled={busy}
              value={center}
              onChange={(e) => {
                setCenter(e.target.value);
                setTab("overview");
                setCreating(false);
                setQuery("");
                setStatus("all");
              }}
            >
              {centers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {labels[c.role] || c.role}
                </option>
              ))}
            </select>
          </Field>
          <nav
            className="flex gap-2 overflow-x-auto rounded-2xl border border-border bg-card p-2"
            aria-label="بخش‌های مدیریت مرکز"
          >
            {[
              { key: "overview", label: "نمای کلی", icon: LayoutDashboard },
              { key: "tournaments", label: "مسابقات", icon: Trophy },
              { key: "finance", label: "امور مالی", icon: Wallet },
              { key: "photos", label: "تصاویر مرکز", icon: Building2 },
              { key: "profile", label: "اطلاعات مرکز", icon: Building2 },
              { key: "resources", label: "تجهیزات و ساعات", icon: Monitor },
              ...(role === "owner" ? [{ key: "staff", label: "همکاران", icon: Users }] : []),
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                aria-pressed={tab === key}
                className="flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-primary/5 aria-pressed:bg-primary/15 aria-pressed:text-primary"
                onClick={() => setTab(key)}
              >
                <Icon size={17} />
                {label}
              </button>
            ))}
          </nav>
          {loading && (
            <p role="status" className="rounded-2xl border border-border p-6 text-muted-foreground">
              در حال دریافت مسابقات مرکز…
            </p>
          )}
          {!loading && !error && tab === "overview" && (
            <CenterOverview
              events={events}
              canEdit={canEdit}
              onOpen={(financial) => setTab(financial ? "finance" : "tournaments")}
            />
          )}
          {!loading && !error && tab === "finance" && (
            <CenterFinance events={events} instructions={instructions} />
          )}
          {tab === "tournaments" && (
            <>
              <div className="rounded-xl border border-border p-4 leading-8">
                <p>
                  سهم پلتفرم: ۱۰٪ × تعداد نفرات × ورودی هر نفر؛ در مسابقه تیمی تعداد نفرات برابر
                  تعداد تیم × اندازه تیم است. پرداخت پیش از انتشار مسابقه.
                </p>
                <p>
                  پرداخت ورودی بازیکنان و جوایز با گیم‌نت است. ثبت رسید به معنای تأیید وصول نیست.
                </p>
                <p className="whitespace-pre-wrap">
                  {instructions ||
                    "اطلاعات حساب مقصد هنوز توسط مدیریت تنظیم نشده است؛ تا اعلام حساب معتبر، وجهی واریز نکن."}
                </p>
              </div>
              {canEdit && creating && (
                <div className="rounded-2xl border border-primary/30 bg-card p-5">
                  <div className="mb-5 flex items-center justify-between">
                    <h2 className="font-bold">مسابقه جدید</h2>
                    <button
                      type="button"
                      className="text-sm text-muted-foreground"
                      onClick={() => setCreating(false)}
                    >
                      بستن فرم
                    </button>
                  </div>
                  <CreateTournament key={center} center={center} busy={busy} act={act} />
                </div>
              )}
              <div className="flex flex-col gap-3 sm:flex-row">
                <label className="flex flex-1 items-center gap-2 rounded-xl border border-border px-3">
                  <Search size={17} className="text-muted-foreground" />
                  <input
                    aria-label="جست‌وجوی مسابقات"
                    className="w-full bg-transparent py-3 outline-none"
                    placeholder="جست‌وجوی نام مسابقه…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <select
                  aria-label="وضعیت مسابقه"
                  className={inputClass + " sm:w-48"}
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="all">همه وضعیت‌ها</option>
                  <option value="active">فعال</option>
                  <option value="draft">پیش‌نویس</option>
                  <option value="completed">پایان‌یافته</option>
                  <option value="cancelled">لغو شده</option>
                </select>
              </div>
              {events
                .filter(
                  (t) =>
                    t.title.includes(query.trim()) &&
                    (status === "all" ||
                      (status === "draft"
                        ? !t.published && !["completed", "cancelled"].includes(t.lifecycle)
                        : status === "active"
                          ? t.published && !["completed", "cancelled"].includes(t.lifecycle)
                          : t.lifecycle === status)),
                )
                .map((t) => (
                  <EventCard key={t.id} event={t} busy={busy} canEdit={canEdit} act={act} />
                ))}
              {!loading && !events.length && (
                <div className="rounded-2xl border border-dashed border-border p-10 text-center">
                  <Trophy className="mx-auto mb-4 text-primary" size={32} />
                  <h2 className="font-bold">اولین مسابقه مرکز را بساز</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    بازی، ظرفیت و جوایز را تعیین کن؛ پیش‌نویس تا تأیید سهم پلتفرم منتشر نمی‌شود.
                  </p>
                </div>
              )}
              {!!events.length &&
                !events.some(
                  (t) =>
                    t.title.includes(query.trim()) &&
                    (status === "all" ||
                      (status === "draft"
                        ? !t.published && !["completed", "cancelled"].includes(t.lifecycle)
                        : status === "active"
                          ? t.published && !["completed", "cancelled"].includes(t.lifecycle)
                          : t.lifecycle === status)),
                ) && (
                  <p className="p-6 text-muted-foreground">مسابقه‌ای با این جست‌وجو پیدا نشد.</p>
                )}
              <p className="text-xs text-muted-foreground">
                فهرست شامل حداکثر ۱۰۰ مسابقه اخیر مرکز است.
              </p>
            </>
          )}
          {tab === "photos" && <PhotoManager key={center} centerId={center} canEdit={canEdit} />}
          {tab === "profile" && (
            <ProfileEditor key={center} center={center} canEdit={canEdit} act={act} busy={busy} />
          )}
          {tab === "resources" && (
            <ResourcesEditor key={center} center={center} canEdit={canEdit} act={act} busy={busy} />
          )}
          {tab === "staff" && role === "owner" && (
            <StaffEditor key={center} center={center} act={act} busy={busy} />
          )}
        </>
      )}
    </section>
  );
}

type Action = (action: () => Promise<unknown>) => Promise<void>;
export function CreateTournament({
  center,
  busy,
  act,
  draft,
}: {
  center: string;
  busy: boolean;
  act: Action;
  draft?: OrganizerTournament;
}) {
  const [capacity, setCapacity] = useState(draft?.capacity || 10);
  const [fee, setFee] = useState(String(draft?.entryFee ?? ""));
  const [games, setGames] = useState<{ gameId: string; name: string; slug: string }[]>([]);
  const [selectedGame, setSelectedGame] = useState(draft?.gameId || "");
  const [mode, setMode] = useState(draft?.mode || "solo");
  const [formats, setFormats] = useState<{ key: string; label: string; teamSize: number | null }[]>(
    [],
  );
  const [formatKey, setFormatKey] = useState(draft?.formatKey || "");
  const teamSize =
    mode === "team"
      ? formats.find((f) => f.key === formatKey)?.teamSize || draft?.teamSize || 1
      : 1;
  useEffect(() => {
    let active = true;
    const game = games.find((g) => g.gameId === selectedGame);
    if (game)
      organizerRequest(`games/${encodeURIComponent(game.slug)}/`)
        .then((raw) => {
          const detail = z
            .object({
              competitiveFormats: z.array(
                z
                  .object({ id: z.string(), label: z.string(), teamSize: z.number().nullable() })
                  .transform((f) => ({ ...f, key: f.id })),
              ),
            })
            .parse(raw);
          if (active) setFormats(detail.competitiveFormats);
        })
        .catch(() => {
          if (active) setGameError("دریافت فرمت‌های بازی انجام نشد.");
        });
    return () => {
      active = false;
    };
  }, [selectedGame, games]);
  const [gameError, setGameError] = useState("");
  useEffect(() => {
    organizerRequest("games/")
      .then((raw) => {
        const parsed = z
          .object({
            items: z.array(z.object({ gameId: z.string(), name: z.string(), slug: z.string() })),
          })
          .parse(raw);
        setGames(parsed.items);
      })
      .catch(() => setGameError("دریافت بازی‌ها انجام نشد؛ صفحه را تازه کن."));
  }, []);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    void act(async () => {
      await organizerRequest(
        draft
          ? `center-admin/tournaments/${draft.id}/draft/`
          : `center-admin/centers/${center}/tournaments/`,
        draft ? "PATCH" : "POST",
        {
          title: text(d, "title"),
          description: text(d, "description"),
          game_id: selectedGame,
          format_key: formatKey,
          team_size: teamSize,
          capacity,
          entry_fee: parseMoney(fee),
          starts_at: localISO(text(d, "starts_at")),
          registration_closes_at: localISO(text(d, "registration_closes_at")),
          check_in_opens_at: localISO(text(d, "check_in_opens_at")),
          mode: text(d, "mode"),
          format_label:
            mode === "team"
              ? formats.find((f) => f.key === formatKey)?.label || ""
              : text(d, "format_label"),
          rules: text(d, "rules")
            .split("\n")
            .filter((s) => s.trim()),
          organizer_terms: text(d, "organizer_terms"),
          prizes: [1, 2, 3]
            .map((place) => ({ place, amount: Number(d.get(`prize${place}`)) }))
            .filter((p) => p.amount > 0),
        },
      );
      form.reset();
    });
  }
  return (
    <details open className="rounded-2xl border border-border bg-card p-5">
      <summary className="cursor-pointer font-bold">
        {draft ? "ویرایش پیش‌نویس" : "ساخت مسابقه جدید"}
      </summary>
      <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="عنوان">
          <input
            className={inputClass}
            name="title"
            defaultValue={draft?.title}
            required
            minLength={3}
            maxLength={240}
          />
        </Field>
        <Field label="بازی">
          {gameError && <span role="alert">{gameError}</span>}
          <select
            key={games.length}
            name="game_id"
            value={selectedGame}
            onChange={(e) => {
              setSelectedGame(e.target.value);
              setFormatKey("");
              setFormats([]);
            }}
            className={inputClass}
            required
          >
            <option value="">انتخاب بازی</option>
            {games.map((g) => (
              <option key={g.gameId} value={g.gameId}>
                {g.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label={mode === "team" ? "تعداد تیم‌ها" : "تعداد بازیکنان"}>
          <input
            className={inputClass}
            type="number"
            min={2}
            max={10000}
            required
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
          />
        </Field>
        <Field label="ورودی هر نفر (تومان)">
          <input
            className={inputClass}
            type="text"
            required
            value={fee}
            inputMode="numeric"
            onChange={(e) => setFee(e.target.value)}
          />
        </Field>
        <p className="sm:col-span-2">
          سهم پلتفرم:{" "}
          <strong>
            {money(Math.ceil((capacity * teamSize * (Number(normalizeDigits(fee)) || 0)) / 10))}
          </strong>
        </p>
        {[
          ["starts_at", "شروع مسابقه"],
          ["registration_closes_at", "پایان ثبت‌نام"],
          ["check_in_opens_at", "شروع اعلام حضور"],
        ].map(([key, label]) => (
          <Field key={key} label={`${label} (به وقت تهران، تاریخ شمسی)`}>
            <input
              name={key}
              className={inputClass}
              type="text"
              placeholder="۱۴۰۵/۰۹/۰۱ ۱۸:۳۰"
              dir="ltr"
              defaultValue={
                draft
                  ? toLocalInput(
                      key === "starts_at"
                        ? draft.startsAt
                        : key === "registration_closes_at"
                          ? draft.registrationClosesAt
                          : draft.checkInOpensAt,
                    )
                  : undefined
              }
              required
            />
          </Field>
        ))}
        <Field label="نوع">
          <select
            className={inputClass}
            name="mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as "solo" | "team")}
          >
            <option value="solo">انفرادی</option>
            <option value="team">تیمی</option>
          </select>
        </Field>
        {mode === "team" && (
          <Field label="فرمت تیمی تأییدشده بازی">
            <select
              className={inputClass}
              value={formatKey}
              onChange={(e) => setFormatKey(e.target.value)}
              required
            >
              <option value="">انتخاب فرمت تیمی</option>
              {formats
                .filter((f) => (f.teamSize || 0) > 1)
                .map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.label} — {f.teamSize} نفر در هر تیم
                  </option>
                ))}
            </select>
          </Field>
        )}
        <Field label={mode === "team" ? "عنوان فرمت از بازی تأییدشده گرفته می‌شود" : "فرمت"}>
          <input
            className={inputClass}
            name="format_label"
            defaultValue={draft?.formatLabel || "1v1"}
            disabled={mode === "team"}
            required
          />
        </Field>
        {[1, 2, 3].map((p) => (
          <Field key={p} label={`جایزه رتبه ${p} (تومان)`}>
            <input
              className={inputClass}
              name={`prize${p}`}
              defaultValue={draft?.prizes.find((prize) => prize.place === p)?.amount}
              type="number"
              min={p === 1 ? 1 : 0}
              max={1e12}
              required={p === 1}
            />
          </Field>
        ))}
        <Field label="توضیحات">
          <textarea
            className={inputClass}
            name="description"
            defaultValue={draft?.description}
            minLength={20}
            maxLength={5000}
            required
          />
        </Field>
        <Field label="قوانین (هر قانون یک خط)">
          <textarea
            className={inputClass}
            name="rules"
            defaultValue={draft?.rules.join("\n")}
            required
          />
        </Field>
        <Field label="شرایط دریافت ورودی، لغو، پرداخت جایزه و مهلت واریز">
          <textarea
            className={inputClass}
            name="organizer_terms"
            defaultValue={draft?.terms}
            minLength={20}
            maxLength={5000}
            required
          />
        </Field>
        <label className="flex gap-2 text-sm sm:col-span-2">
          <input type="checkbox" required />
          تعهد پرداخت جوایز و ثبت رسید صحیح را می‌پذیرم. مبلغ سهم پلتفرم بر اساس ظرفیت اعلامی است.
        </label>
        <button className={buttonClass} disabled={busy || !games.length}>
          {draft ? "ذخیره پیش‌نویس و محاسبه مجدد سهم" : "ثبت پیش‌نویس و محاسبه سهم"}
        </button>
      </form>
    </details>
  );
}
export function TournamentWorkspace({
  event: t,
  busy,
  canEdit,
  act,
  paymentInstructions,
}: {
  event: OrganizerTournament;
  busy: boolean;
  canEdit: boolean;
  act: Action;
  paymentInstructions: string;
}) {
  const [participants, setParticipants] = useState<z.infer<typeof participantsSchema>["items"]>([]);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [view, setView] = useState("summary");
  const [loadError, setLoadError] = useState("");
  const [loadingPeople, setLoadingPeople] = useState(false);
  const loadLock = useRef(false);
  const load = async () => {
    if (loadLock.current) return;
    loadLock.current = true;
    setLoadingPeople(true);
    setLoadError("");
    try {
      const data = participantsSchema.parse(
        await organizerRequest(`center-admin/tournaments/${t.id}/participants/`),
      );
      setParticipants(data.items);
      setLoaded(true);
    } catch {
      setLoadError("دریافت شرکت‌کنندگان انجام نشد؛ دوباره تلاش کن.");
    } finally {
      setLoadingPeople(false);
      loadLock.current = false;
    }
  };
  const next: Record<string, [string, string]> = {
    registration_open: ["registration_closed", "بستن ثبت‌نام"],
    filling: ["registration_closed", "بستن ثبت‌نام"],
    registration_closed: ["check_in", "فعال‌کردن حضور"],
    check_in: ["in_progress", "شروع مسابقه"],
    in_progress: ["completed", "پایان مسابقه"],
  };
  return (
    <article className="space-y-5">
      <header className="rounded-3xl border border-primary/20 bg-gradient-to-bl from-primary/10 to-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">
            {!t.published ? "پیش‌نویس" : labels[t.lifecycle] || t.lifecycle}
          </span>
          <Link to="/dashboard/center" className="text-sm text-muted-foreground">
            بازگشت به پنل مرکز ←
          </Link>
        </div>
        <h1 className="text-2xl font-black">{t.title}</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          {t.formatLabel} · {t.mode === "team" ? "تیمی" : "انفرادی"} ·{" "}
          {new Date(t.startsAt).toLocaleString("fa-IR", {
            timeZone: "Asia/Tehran",
            dateStyle: "medium",
            timeStyle: "short",
          })}{" "}
          (تهران)
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            [
              "ثبت‌نام",
              `${t.registeredCount.toLocaleString("fa-IR")} / ${t.capacity.toLocaleString("fa-IR")} ${t.mode === "team" ? "تیم" : "نفر"}`,
            ],
            ["ورودی هر نفر", money(t.entryFee)],
            ["سهم پلتفرم", money(t.commission)],
            ["مجموع جایزه", money(t.prizes.reduce((sum, p) => sum + p.amount, 0))],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-background/60 p-3">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="mt-2 text-sm font-bold">{value}</p>
            </div>
          ))}
        </div>
      </header>
      <nav
        className="flex gap-2 overflow-x-auto rounded-2xl border border-border bg-card p-2"
        aria-label="بخش‌های مسابقه"
      >
        {[
          ["summary", "خلاصه و اجرا"],
          ["participants", "شرکت‌کنندگان و حضور"],
          ["bracket", "جدول بازی‌ها"],
          ["finance", "مالی و جوایز"],
        ].map(([key, label]) => (
          <button
            key={key}
            aria-pressed={view === key}
            className="shrink-0 rounded-xl px-4 py-3 text-sm text-muted-foreground aria-pressed:bg-primary/15 aria-pressed:text-primary"
            onClick={() => {
              setView(key);
              if ((key === "participants" || key === "finance") && !loaded) void load();
            }}
          >
            {label}
          </button>
        ))}
      </nav>
      {view === "summary" && (
        <section className="space-y-5 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-bold">وضعیت اجرا</h2>
          <p className="text-sm leading-7 text-muted-foreground">
            {!t.published
              ? t.commissionState === "paid"
                ? "سهم پلتفرم تأیید شده؛ زمان‌های ثبت‌نام و مسابقه را بررسی و منتشر کن."
                : "این پیش‌نویس عمومی نیست؛ ابتدا رسید سهم پلتفرم را در بخش مالی ثبت کن."
              : "حضور بازیکنان و نتیجه‌های نهایی را بررسی کن. شروع و پایان مسابقه فقط با شرایط رسمی بک‌اند ثبت می‌شود."}
          </p>
          {canEdit && (
            <div className="flex flex-wrap gap-3">
              {!t.published && t.commissionState === "paid" && (
                <button
                  className={buttonClass}
                  disabled={busy}
                  onClick={() =>
                    void act(() =>
                      organizerRequest(`center-admin/tournaments/${t.id}/actions/`, "POST", {
                        command: "publish",
                      }),
                    )
                  }
                >
                  انتشار و بازکردن ثبت‌نام
                </button>
              )}
              {t.published && next[t.lifecycle] && (
                <button
                  className={buttonClass}
                  disabled={busy}
                  onClick={() =>
                    void act(() =>
                      organizerRequest(`center-admin/tournaments/${t.id}/actions/`, "POST", {
                        command: next[t.lifecycle][0],
                      }),
                    )
                  }
                >
                  {next[t.lifecycle][1]}
                </button>
              )}
              {t.published && !["completed", "cancelled", "in_progress"].includes(t.lifecycle) && (
                <button
                  className="rounded-xl border border-destructive p-3"
                  disabled={busy}
                  onClick={() => {
                    if (
                      window.confirm(
                        "مسابقه لغو شود؟ مسئولیت تسویه ورودی‌ها طبق شرایط با گیم‌نت است.",
                      )
                    )
                      void act(() =>
                        organizerRequest(`center-admin/tournaments/${t.id}/actions/`, "POST", {
                          command: "cancelled",
                        }),
                      );
                  }}
                >
                  لغو مسابقه
                </button>
              )}
            </div>
          )}
          {canEdit && !t.published && t.receipts.length === 0 && (
            <button className="text-primary underline" onClick={() => setEditing(!editing)}>
              ویرایش پیش‌نویس
            </button>
          )}
          {editing && <CreateTournament draft={t} center="" busy={busy} act={act} />}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <h3 className="mb-3 text-sm font-bold">معرفی مسابقه</h3>
              <p className="whitespace-pre-wrap text-sm leading-8 text-muted-foreground">
                {t.description}
              </p>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-bold">زمان‌بندی</h3>
              {[
                ["پایان ثبت‌نام", t.registrationClosesAt],
                ["شروع اعلام حضور", t.checkInOpensAt],
                ["شروع مسابقه", t.startsAt],
              ].map(([label, date]) => (
                <p key={label} className="mb-3 text-xs leading-7 text-muted-foreground">
                  {label}:{" "}
                  {date
                    ? new Date(date).toLocaleString("fa-IR", {
                        timeZone: "Asia/Tehran",
                        dateStyle: "medium",
                        timeStyle: "short",
                      })
                    : "ثبت نشده"}
                </p>
              ))}
            </div>
          </div>
          <h3 className="text-sm font-bold">قوانین مسابقه</h3>
          <ol className="list-inside list-decimal space-y-2 text-sm leading-7 text-muted-foreground">
            {t.rules.map((rule, i) => (
              <li key={i}>{rule}</li>
            ))}
          </ol>
          <h3 className="text-sm font-bold">شرایط ورودی، لغو و جوایز</h3>
          <p className="whitespace-pre-wrap text-sm leading-8 text-muted-foreground">{t.terms}</p>
        </section>
      )}
      {view === "participants" && (
        <TournamentParticipants
          tournament={t}
          participants={participants}
          loaded={loaded}
          loading={loadingPeople}
          error={loadError}
          onRefresh={load}
          canEdit={canEdit}
        />
      )}
      {view === "bracket" && <OrganizerBracket tournament={t} canEdit={canEdit} />}
      {view === "finance" && (
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-bold">سهم پلتفرم و رسیدهای مسابقه</h2>
          <p className="whitespace-pre-wrap rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm leading-8">
            {paymentInstructions ||
              "حساب مقصد هنوز توسط مدیریت اعلام نشده است؛ تا اعلام حساب معتبر وجهی واریز نکن."}
          </p>
          <p className="text-sm">
            {money(t.commission)} · {labels[t.commissionState] || "نیازمند بررسی"}
          </p>
          <p className="text-xs leading-7 text-muted-foreground">
            پرداخت ورودی بازیکنان به مرکز و استرداد هنوز در این بخش ثبت نمی‌شوند. ثبت رسید به معنای
            وصول خودکار بانکی نیست.
          </p>
          {t.receipts.map((r) => (
            <ReceiptCard key={r.id} receipt={r} />
          ))}
          {canEdit && ["unpaid", "rejected"].includes(t.commissionState) && (
            <ReceiptForm tournament={t} kind="commission" busy={busy} act={act} participants={[]} />
          )}

          <h3 className="font-bold">جوایز اعلام‌شده</h3>
          {t.prizes.map((p) => (
            <p key={p.place} className="text-sm">
              رتبه {p.place.toLocaleString("fa-IR")}: {money(p.amount)}
            </p>
          ))}
          {loadingPeople && <p role="status">در حال دریافت دریافت‌کنندگان…</p>}
          {loadError && (
            <p role="alert" className="text-sm text-destructive">
              {loadError}
              <button onClick={() => void load()} className="mr-3 underline">
                تلاش مجدد
              </button>
            </p>
          )}
          {canEdit && t.lifecycle === "completed" && (
            <>
              <p className="text-xs leading-7 text-muted-foreground">
                دریافت‌کننده باید برنده همان رتبه در جدول نهایی باشد؛ برای تیم، حساب نماینده
                ثبت‌نام‌کننده انتخاب می‌شود.
              </p>
              <ReceiptForm
                tournament={t}
                kind="prize"
                busy={busy}
                act={act}
                participants={participants.filter((p) => p.status === "confirmed")}
              />
            </>
          )}
        </section>
      )}
    </article>
  );
}
function EventCard({
  event: t,
}: {
  event: OrganizerTournament;
  busy: boolean;
  canEdit: boolean;
  act: Action;
}) {
  return (
    <article className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs text-primary">
            {!t.published ? "پیش‌نویس" : labels[t.lifecycle] || t.lifecycle}
          </p>
          <h2 className="text-lg font-bold">{t.title}</h2>
          <p className="mt-3 text-xs leading-7 text-muted-foreground">
            {t.registeredCount.toLocaleString("fa-IR")} از {t.capacity.toLocaleString("fa-IR")}{" "}
            {t.mode === "team" ? "تیم" : "نفر"} ·{" "}
            {new Date(t.startsAt).toLocaleDateString("fa-IR", { timeZone: "Asia/Tehran" })}
          </p>
        </div>
        <Link to="/dashboard/center-tournaments/$id" params={{ id: t.id }} className={buttonClass}>
          مدیریت مسابقه ↖
        </Link>
      </div>
      <div className="mt-4 flex flex-wrap gap-4 border-t border-border pt-4 text-xs text-muted-foreground">
        <span>سهم: {money(t.commission)}</span>
        <span>{labels[t.commissionState] || "نیازمند بررسی"}</span>
        <span>جایزه: {money(t.prizes.reduce((sum, p) => sum + p.amount, 0))}</span>
      </div>
    </article>
  );
}

function ReceiptForm({
  tournament: t,
  kind,
  busy,
  act,
  participants,
}: {
  tournament: OrganizerTournament;
  kind: "commission" | "prize";
  busy: boolean;
  act: Action;
  participants: { userId: string; name: string }[];
}) {
  const [place, setPlace] = useState(t.prizes[0]?.place || 1);
  const amount =
    kind === "commission" ? t.commission : t.prizes.find((p) => p.place === place)?.amount || 0;
  return (
    <details className="rounded-xl border border-border p-4">
      <summary>ثبت رسید {kind === "commission" ? "سهم پلتفرم" : "جایزه بازیکن"}</summary>
      <form
        className="mt-4 grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const data = new FormData(form);
          data.set("kind", kind);
          data.set("amount", String(amount));
          data.set("paid_at", localISO(text(data, "paid_at")));
          void act(async () => {
            await organizerRequest(`center-admin/tournaments/${t.id}/receipts/`, "POST", data);
            form.reset();
          });
        }}
      >
        {kind === "prize" && (
          <>
            <Field label="رتبه">
              <select
                className={inputClass}
                name="place"
                value={place}
                onChange={(e) => setPlace(Number(e.target.value))}
              >
                {t.prizes.map((p) => (
                  <option value={p.place} key={p.place}>
                    {p.place}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="بازیکن دریافت‌کننده">
              <select className={inputClass} name="recipient_id" required>
                <option value="">انتخاب بازیکن</option>
                {participants.map((p) => (
                  <option key={p.userId} value={p.userId}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
          </>
        )}
        <p>مبلغ: {money(amount)}</p>
        <Field label="شماره پیگیری بانکی">
          <input
            className={inputClass}
            name="bank_reference"
            pattern="[A-Za-z0-9-]{6,100}"
            required
            dir="ltr"
          />
        </Field>
        <Field label="زمان واریز (به وقت تهران، تاریخ شمسی)">
          <input
            className={inputClass}
            type="text"
            placeholder="۱۴۰۵/۰۹/۰۱ ۱۸:۳۰"
            dir="ltr"
            name="paid_at"
            required
          />
        </Field>
        <Field label="تصویر رسید (PNG / JPEG / WebP، تا ۵ مگابایت)">
          <input
            className={inputClass}
            type="file"
            name="file"
            accept="image/png,image/jpeg,image/webp"
            required
          />
        </Field>
        <button
          className={buttonClass}
          disabled={busy || (kind === "prize" && !participants.length)}
        >
          ارسال برای بررسی
        </button>
      </form>
    </details>
  );
}

export function ProfileEditor({
  center,
  canEdit,
  act,
  busy,
}: {
  center: string;
  canEdit: boolean;
  act: Action;
  busy: boolean;
}) {
  const [profile, setProfile] = useState<Record<string, string | boolean>>({});
  const [error, setError] = useState("");
  useEffect(() => {
    organizerRequest(`center-admin/centers/${center}/`)
      .then((raw) => setProfile(z.record(z.union([z.string(), z.boolean()])).parse(raw)))
      .catch(() => setError("دریافت اطلاعات مرکز انجام نشد."));
  }, [center]);
  const fields = [
    ["name", "نام مرکز"],
    ["district", "محله"],
    ["summary", "خلاصه (حداقل ۲۰ حرف)"],
    ["description", "معرفی (حداقل ۴۰ حرف)"],
    ["street_address", "آدرس خیابان"],
    ["address_locality", "شهر"],
    ["address_region", "استان"],
    ["postal_code", "کد پستی"],
    ["display_address", "آدرس نمایشی"],
    ["business_phone", "شماره تماس عمومی"],
    ["map_url", "لینک نقشه"],
  ];
  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        const payload: Record<string, string | boolean> = {};
        fields.forEach(([k]) => {
          payload[k] = text(d, k);
        });
        ["show_address", "show_phone", "show_map"].forEach((k) => {
          payload[k] = d.has(k);
        });
        void act(() => organizerRequest(`center-admin/centers/${center}/`, "PATCH", payload));
      }}
    >
      {error && <p role="alert">{error}</p>}
      {fields.map(([k, label]) => (
        <Field key={`${k}-${profile[k]}`} label={label}>
          <input
            className={inputClass}
            name={k}
            defaultValue={String(profile[k] ?? "")}
            disabled={!canEdit}
          />
        </Field>
      ))}
      {[
        ["show_address", "نمایش آدرس"],
        ["show_phone", "نمایش شماره"],
        ["show_map", "نمایش نقشه"],
      ].map(([k, label]) => (
        <label key={`${k}-${profile[k]}`}>
          <input
            type="checkbox"
            name={k}
            defaultChecked={Boolean(profile[k])}
            disabled={!canEdit}
          />{" "}
          {label}
        </label>
      ))}
      {canEdit && (
        <button className={buttonClass} disabled={busy || !profile.name}>
          ذخیره اطلاعات مرکز
        </button>
      )}
    </form>
  );
}
const equipmentSchema = z.object({
  items: z.array(z.object({ equipmentId: z.string(), label: z.string(), isPublic: z.boolean() })),
});
const stationSchema = z.object({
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
export function ResourcesEditor({
  center,
  canEdit,
  act,
  busy,
}: {
  center: string;
  canEdit: boolean;
  act: Action;
  busy: boolean;
}) {
  const [equipment, setEquipment] = useState<z.infer<typeof equipmentSchema>["items"]>([]);
  const [stations, setStations] = useState<z.infer<typeof stationSchema>["items"]>([]);
  const [hours, setHours] = useState<z.infer<typeof hoursSchema>["items"]>([]);
  const [error, setError] = useState("");
  const base = `center-admin/centers/${center}/`;
  async function load() {
    const [e, s, h] = await Promise.all([
      organizerRequest(`${base}equipment/`),
      organizerRequest(`${base}stations/`),
      organizerRequest(`${base}hours/`),
    ]);
    setEquipment(equipmentSchema.parse(e).items);
    setStations(stationSchema.parse(s).items);
    setHours(hoursSchema.parse(h).items);
  }
  useEffect(() => {
    let active = true;
    Promise.all([
      organizerRequest(`${base}equipment/`),
      organizerRequest(`${base}stations/`),
      organizerRequest(`${base}hours/`),
    ])
      .then(([e, s, h]) => {
        if (active) {
          setEquipment(equipmentSchema.parse(e).items);
          setStations(stationSchema.parse(s).items);
          setHours(hoursSchema.parse(h).items);
        }
      })
      .catch(() => {
        if (active) setError("دریافت منابع مرکز انجام نشد.");
      });
    return () => {
      active = false;
    };
  }, [base]);
  const change = (path: string, method: string, data?: unknown) =>
    act(async () => {
      await organizerRequest(base + path, method, data);
      await load();
    });
  const days = ["دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه", "یکشنبه"];
  return (
    <div className="space-y-6">
      {error && <p role="alert">{error}</p>}
      <h2 className="text-xl font-bold">تجهیزات</h2>
      {equipment.map((item) => (
        <div className="flex flex-wrap items-center gap-3" key={item.equipmentId}>
          <span>
            {item.label} — {item.isPublic ? "عمومی" : "داخلی"}
          </span>
          {canEdit && (
            <>
              <button
                disabled={busy}
                className="text-primary underline"
                onClick={() =>
                  void change(`equipment/${item.equipmentId}/`, "PATCH", {
                    label: item.label,
                    isPublic: !item.isPublic,
                  })
                }
              >
                تغییر نمایش عمومی
              </button>
              <button
                disabled={busy}
                onClick={() => {
                  if (window.confirm("این تجهیز حذف شود؟"))
                    void change(`equipment/${item.equipmentId}/`, "DELETE");
                }}
              >
                حذف
              </button>
            </>
          )}
        </div>
      ))}
      {canEdit && (
        <form
          className="flex flex-wrap gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            const d = new FormData(f);
            void change("equipment/", "POST", {
              label: text(d, "label"),
              isPublic: d.has("public"),
            });
          }}
        >
          <input
            aria-label="نام تجهیز"
            className={inputClass}
            name="label"
            required
            placeholder="نام تجهیز"
          />
          <label>
            <input type="checkbox" name="public" defaultChecked />
            نمایش عمومی
          </label>
          <button disabled={busy} className={buttonClass}>
            افزودن تجهیز
          </button>
        </form>
      )}
      <h2 className="text-xl font-bold">ایستگاه‌های بازی</h2>
      {stations.map((item) => (
        <div className="flex flex-wrap items-center gap-3" key={item.stationId}>
          <span>
            {item.code} — {equipment.find((e) => e.equipmentId === item.equipmentId)?.label}
          </span>
          {canEdit ? (
            <>
              <select
                aria-label={`وضعیت ${item.code}`}
                className="rounded-xl border border-border bg-background p-2"
                value={item.state}
                disabled={busy}
                onChange={(e) =>
                  void change(`stations/${item.stationId}/`, "PATCH", { state: e.target.value })
                }
              >
                <option value="active">فعال</option>
                <option value="maintenance">تعمیر</option>
                <option value="disabled">غیرفعال</option>
              </select>
              <button
                disabled={busy}
                onClick={() => {
                  if (window.confirm("ایستگاه حذف شود؟"))
                    void change(`stations/${item.stationId}/`, "DELETE");
                }}
              >
                حذف
              </button>
            </>
          ) : (
            <span>{item.state}</span>
          )}
        </div>
      ))}
      {canEdit && (
        <form
          className="grid gap-3 sm:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            void change("stations/", "POST", {
              code: text(d, "code"),
              equipmentId: text(d, "equipmentId"),
            });
          }}
        >
          <input
            aria-label="کد ایستگاه"
            className={inputClass}
            name="code"
            required
            placeholder="کد ایستگاه"
          />
          <select aria-label="تجهیز ایستگاه" className={inputClass} name="equipmentId" required>
            {equipment.map((e) => (
              <option key={e.equipmentId} value={e.equipmentId}>
                {e.label}
              </option>
            ))}
          </select>
          <button disabled={busy || !equipment.length} className={buttonClass}>
            افزودن ایستگاه
          </button>
        </form>
      )}
      <h2 className="text-xl font-bold">ساعت کاری هفتگی</h2>
      <p>روزهای بدون انتخاب، تعطیل ثبت می‌شوند. پایان هر بازه باید بعد از آغاز آن باشد.</p>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          const items = days.flatMap((_, weekday) =>
            d.has(`day${weekday}`)
              ? [
                  {
                    weekday,
                    opens: text(d, `open${weekday}`),
                    closes: text(d, `close${weekday}`),
                    isPublic: true,
                  },
                ]
              : [],
          );
          void change("hours/", "PUT", items);
        }}
      >
        {days.map((day, i) => {
          const h = hours.find((h) => h.weekday === i);
          return (
            <div className="flex flex-wrap gap-3" key={`${day}-${h?.opens}-${h?.closes}`}>
              <label>
                <input
                  name={`day${i}`}
                  type="checkbox"
                  defaultChecked={Boolean(h)}
                  disabled={!canEdit}
                />
                {day}
              </label>
              <input
                type="time"
                name={`open${i}`}
                aria-label={`شروع ${day}`}
                defaultValue={h?.opens || "10:00"}
                disabled={!canEdit}
              />
              <input
                type="time"
                name={`close${i}`}
                aria-label={`پایان ${day}`}
                defaultValue={h?.closes || "22:00"}
                disabled={!canEdit}
              />
            </div>
          );
        })}
        {canEdit && (
          <button className={buttonClass} disabled={busy}>
            ذخیره برنامه هفتگی
          </button>
        )}
      </form>
    </div>
  );
}
export function StaffEditor({ center, act, busy }: { center: string; act: Action; busy: boolean }) {
  const schema = z.object({
    items: z.array(
      z.object({
        membershipId: z.string(),
        userId: z.string(),
        role: z.string(),
        active: z.boolean(),
      }),
    ),
  });
  const [staff, setStaff] = useState<z.infer<typeof schema>["items"]>([]);
  const [error, setError] = useState("");
  const path = `center-admin/centers/${center}/staff/`;
  useEffect(() => {
    organizerRequest(path)
      .then((raw) => setStaff(schema.parse(raw).items))
      .catch(() => setError("دریافت همکاران انجام نشد."));
  }, [path]); // eslint-disable-line react-hooks/exhaustive-deps
  const change = (suffix: string, method: string, body: unknown) =>
    act(async () => {
      await organizerRequest(path + suffix, method, body);
      setStaff(schema.parse(await organizerRequest(path)).items);
    });
  return (
    <div className="space-y-4">
      {error && <p role="alert">{error}</p>}
      <h2 className="text-xl font-bold">دسترسی همکاران</h2>
      <p>
        شناسه حساب همکار را از پروفایل او یا مدیریت دریافت کن. تغییر مالک فقط با بررسی مدیریت انجام
        می‌شود.
      </p>
      {staff.map((s) => (
        <div
          key={s.membershipId}
          className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-3"
        >
          <span dir="ltr">{s.userId}</span>
          <span>
            {labels[s.role] || s.role} — {s.active ? "فعال" : "غیرفعال"}
          </span>
          {s.role !== "owner" && (
            <>
              <select
                aria-label="نقش همکار"
                disabled={busy}
                value={s.role}
                onChange={(e) =>
                  void change(`${s.membershipId}/`, "PATCH", {
                    role: e.target.value,
                    active: s.active,
                  })
                }
              >
                <option value="manager">مدیر</option>
                <option value="staff">همکار</option>
              </select>
              <button
                disabled={busy}
                onClick={() =>
                  void change(`${s.membershipId}/`, "PATCH", { role: s.role, active: !s.active })
                }
              >
                {s.active ? "غیرفعال‌کردن" : "فعال‌کردن"}
              </button>
            </>
          )}
        </div>
      ))}
      <form
        className="grid gap-3 sm:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          void change("", "POST", { userId: text(d, "userId"), role: text(d, "role") });
        }}
      >
        <input
          className={inputClass}
          name="userId"
          aria-label="شناسه حساب همکار"
          placeholder="شناسه حساب"
          required
        />
        <select className={inputClass} name="role" aria-label="نقش">
          <option value="staff">همکار</option>
          <option value="manager">مدیر</option>
        </select>
        <button className={buttonClass} disabled={busy}>
          افزودن همکار
        </button>
      </form>
    </div>
  );
}

