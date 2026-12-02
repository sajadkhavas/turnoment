import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { useEffect, useRef, useState } from "react";
import {
  Plus,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  CalendarDays,
  Coins,
  Trophy,
  Monitor,
  Gamepad2,
  Save,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useReview } from "./review-context";
import {
  faNumber,
  normalizeDigits,
  parseMoney,
  money,
  quickSchedule,
  validateSchedule,
  isoToJalaliInput,
  jalaliToISO,
  tehranDate,
  tehranTime,
} from "@/lib/organizer-review/rules";
import { organizerRequest, organizerTournamentSchema } from "@/lib/organizer-api";
import { JalaliDateInput } from "./date-input";
export function QuickCreate() {
  const {
    createOpen,
    setCreateOpen,
    refresh,
    notify,
    center,
    centerId,
    role,
    editingDraft,
    setEditingDraft,
  } = useReview();
  const [step, setStep] = useState(0),
    [full, setFull] = useState(false),
    [game, setGame] = useState(""),
    [platform, setPlatform] = useState(""),
    [capacity, setCapacity] = useState("16"),
    [teamSize, setTeamSize] = useState("1"),
    [title, setTitle] = useState(""),
    [fee, setFee] = useState(""),
    [free, setFree] = useState(true),
    [prize, setPrize] = useState(""),
    [noPrize, setNoPrize] = useState(true),
    [preset, setPreset] = useState<10 | 30 | "custom">(10),
    [custom, setCustom] = useState(""),
    [error, setError] = useState(""),
    [rules, setRules] = useState(
      "حضور پیش از شروع مسابقه الزامی است.\nتنظیمات بازی پیش از شروع با داور تأیید شود.",
    ),
    [createdAt, setCreatedAt] = useState(Date.now()),
    [schedule, setSchedule] = useState(() => quickSchedule(Date.now(), 10));
  const [games, setGames] = useState<{ gameId: string; name: string; platforms: string[] }[]>([]);
  const [formats, setFormats] = useState<{ id: string; label: string; teamSize: number | null }[]>(
    [],
  );
  const [formatKey, setFormatKey] = useState("");
  const [pending, setPending] = useState(false);
  const [secondPrize, setSecondPrize] = useState("");
  const [thirdPrize, setThirdPrize] = useState("");
  useEffect(() => {
    if (!createOpen) {
      setEditingDraft(null);
      return;
    }
    setStep(0);
    setError("");
    if (editingDraft) {
      const t = editingDraft;
      setTitle(t.title);
      setGame(t.gameId);
      setPlatform(t.gamePlatform || "");
      setCapacity(String(t.capacity));
      setTeamSize(String(t.teamSize));
      setFee(String(t.entryFee));
      setFree(t.entryFee === 0);
      setRules(t.rules.join("\n"));
      setNoPrize(!t.prizes.length);
      setPrize(String(t.prizes.find((p) => p.place === 1)?.amount || ""));
      setSecondPrize(String(t.prizes.find((p) => p.place === 2)?.amount || ""));
      setThirdPrize(String(t.prizes.find((p) => p.place === 3)?.amount || ""));
      setFormatKey(t.formatKey);
      setPreset("custom");
      setCustom(isoToJalaliInput(t.startsAt));
      setSchedule({
        startsAt: t.startsAt,
        registrationClosesAt: t.registrationClosesAt || t.startsAt,
        checkInOpensAt: t.checkInOpensAt || t.startsAt,
      });
    } else {
      setTitle("");
      setRules("حضور پیش از شروع مسابقه الزامی است.\nتنظیمات بازی پیش از شروع با داور تأیید شود.");
      setGame("");
      setCapacity("16");
      setTeamSize("1");
      setFee("");
      setFree(true);
      setPrize("");
      setSecondPrize("");
      setThirdPrize("");
      setNoPrize(true);
      setPreset(10);
      setSchedule(quickSchedule(Date.now(), 10));
    }
  }, [createOpen, editingDraft]);
  useEffect(() => {
    if (!createOpen) return;
    let active = true;
    organizerRequest("games/")
      .then((raw) => {
        const data = raw as { items: { gameId: string; name: string; platforms: string[] }[] };
        if (active) setGames(data.items);
      })
      .catch((e) => {
        if (active) setError(organizerErrorMessage(e));
      });
    return () => {
      active = false;
    };
  }, [createOpen]);
  useEffect(() => {
    setFormats([]);
    setFormatKey(editingDraft?.gameId === game ? editingDraft.formatKey : "");
    setPlatform("");
    const selected = games.find((g) => g.gameId === game);
    if (!selected) return;
    setPlatform(
      (editingDraft?.gameId === game ? editingDraft.gamePlatform : undefined) ||
        selected.platforms[0] ||
        "",
    );
    let active = true;
    organizerRequest(`games/${(selected as unknown as { slug: string }).slug}/`)
      .then((raw) => {
        if (active)
          setFormats(
            (
              raw as {
                competitiveFormats: { id: string; label: string; teamSize: number | null }[];
              }
            ).competitiveFormats,
          );
      })
      .catch((e) => {
        if (active) setError(organizerErrorMessage(e));
      });
    return () => {
      active = false;
    };
  }, [game, games]);
  const submitLock = useRef(false);
  function refreshTime() {
    const now = Date.now();
    setCreatedAt(now);
    if (preset !== "custom") setSchedule(quickSchedule(now, preset));
    setError("");
  }
  function next() {
    try {
      const c = parseMoney(capacity);
      if (c < 2 || c > 10000) throw new Error("ظرفیت باید بین ۲ و ۱۰٬۰۰۰ باشد.");
      if (!free) parseMoney(fee);
      if (!noPrize) parseMoney(prize);
      if (title.trim().length < 3) throw new Error("عنوان مسابقه را کامل کنید.");
      if (preset === "custom") {
        const start = jalaliToISO(custom);
        if (!editingDraft || custom !== isoToJalaliInput(editingDraft.startsAt))
          setSchedule({
            startsAt: start,
            registrationClosesAt: new Date(Date.parse(start) - 5 * 60000).toISOString(),
            checkInOpensAt: new Date(Date.parse(start) - 4 * 60000).toISOString(),
          });
      }
      setStep(step + 1);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? organizerErrorMessage(e) : "اطلاعات را بررسی کنید.");
    }
  }
  async function save(asDraft: boolean) {
    if (submitLock.current) return;
    submitLock.current = true;
    setPending(true);
    setError("");
    try {
      if (!["owner", "manager"].includes(role))
        throw Error("برای ساخت مسابقه دسترسی مدیریت لازم است.");
      if (!game || !games.some((g) => g.gameId === game)) throw Error("بازی را انتخاب کنید.");
      if (!validateSchedule(schedule, Date.now()))
        throw Error("زمان‌ها گذشته‌اند؛ زمان‌بندی را تازه کنید.");
      const size = parseMoney(teamSize);
      const format = formats.find((f) => f.id === formatKey);
      if (size > 1 && (!format || format.teamSize !== size))
        throw Error("فرمت تیمی معتبر را انتخاب کنید.");
      const raw = await organizerRequest(
        editingDraft
          ? `center-admin/tournaments/${editingDraft.id}/draft/`
          : `center-admin/centers/${centerId}/tournaments/`,
        editingDraft ? "PATCH" : "POST",
        {
          title: title.trim(),
          description:
            editingDraft?.description ||
            `مسابقه ${title.trim()} در ${center}؛ جزئیات و قوانین این رویداد را پیش از ثبت‌نام بررسی کنید.`,
          game_id: game,
          game_platform: platform,
          capacity: parseMoney(capacity),
          entry_fee: free ? 0 : parseMoney(fee),
          starts_at: schedule.startsAt,
          registration_closes_at: schedule.registrationClosesAt,
          check_in_opens_at: schedule.checkInOpensAt,
          mode: size === 1 ? "solo" : "team",
          team_size: size,
          format_key: formatKey,
          format_label: format?.label || "1v1",
          rules: rules
            .split("\n")
            .map((r) => r.trim())
            .filter(Boolean),
          organizer_terms:
            editingDraft?.terms ||
            "ورودی و پرداخت جایزه مطابق اطلاعات منتشرشده این مسابقه بر عهده مرکز برگزارکننده است.",
          prizes: noPrize
            ? []
            : [
                { place: 1, amount: parseMoney(prize) },
                ...(secondPrize.trim() ? [{ place: 2, amount: parseMoney(secondPrize) }] : []),
                ...(thirdPrize.trim() ? [{ place: 3, amount: parseMoney(thirdPrize) }] : []),
              ],
        },
      );
      const event = organizerTournamentSchema.parse(
        (raw as { tournament?: unknown }).tournament || raw,
      );
      if (!asDraft) {
        try {
          await organizerRequest(`center-admin/tournaments/${event.id}/actions/`, "POST", {
            command: "publish",
          });
        } catch (e) {
          await refresh();
          setCreateOpen(false);
          notify(
            `پیش‌نویس ذخیره شد؛ انتشار انجام نشد: ${e instanceof Error ? organizerErrorMessage(e) : "از جزئیات مسابقه دوباره تلاش کنید."}`,
          );
          return;
        }
      }
      await refresh();
      notify(asDraft ? "پیش‌نویس ذخیره شد." : "مسابقه منتشر شد.");
      setCreateOpen(false);
      setStep(0);
    } catch (e) {
      setError(
        e instanceof Error
          ? organizerErrorMessage(e)
          : "ثبت انجام نشد. فهرست مسابقات را قبل از تلاش دوباره بررسی کنید.",
      );
    } finally {
      submitLock.current = false;
      setPending(false);
    }
  }
  return (
    <Dialog
      open={createOpen}
      onOpenChange={(open) => {
        if (pending) return;
        setCreateOpen(open);
      }}
    >
      <DialogContent className="review-dialog" dir="rtl">
        <DialogTitle className="text-xl font-bold">
          {editingDraft ? "ویرایش پیش‌نویس" : "مسابقه جدید"}
        </DialogTitle>
        <DialogDescription>{center}</DialogDescription>
        <div className="review-segments">
          <Button variant={!full ? "default" : "ghost"} onClick={() => setFull(false)}>
            مسابقه سریع
          </Button>
          <Button variant={full ? "default" : "ghost"} onClick={() => setFull(true)}>
            تنظیمات کامل
          </Button>
        </div>
        {Number(teamSize) > 1 && (
          <label>
            فرمت تیمی
            <select value={formatKey} onChange={(e) => setFormatKey(e.target.value)}>
              <option value="">انتخاب فرمت</option>
              {formats
                .filter((f) => f.teamSize === Number(teamSize))
                .map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
            </select>
          </label>
        )}
        <ol className="create-progress">
          {["بازی و ظرفیت", "زمان و هزینه", "بررسی نهایی"].map((s, i) => (
            <li key={s} className={step === i ? "current" : step > i ? "done" : ""}>
              <span>{step > i ? <Check size={14} /> : faNumber(i + 1)}</span>
              {s}
            </li>
          ))}
        </ol>
        {step === 0 && (
          <div className="review-form-grid">
            <label>
              <span>
                <Gamepad2 size={16} /> بازی
              </span>
              <select
                aria-label="بازی"
                value={game}
                onChange={(e) => {
                  setGame(e.target.value);
                  if (!title.trim())
                    setTitle(`جام ${games.find((g) => g.gameId === e.target.value)?.name || ""}`);
                }}
              >
                <option value="">انتخاب بازی</option>
                {games.map((g) => (
                  <option key={g.gameId} value={g.gameId}>
                    {g.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>
                <Monitor size={16} /> پلتفرم
              </span>
              <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
                {(games.find((g) => g.gameId === game)?.platforms || []).map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label className="col-span-full">
              <span>عنوان مسابقه</span>
              <input
                aria-label="عنوان مسابقه"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label>
              <span>ساختار رقابت</span>
              <select>
                <option>تک‌حذفی</option>
              </select>
            </label>
            <label>
              <span>تعداد نفرات هر تیم</span>
              <select value={teamSize} onChange={(e) => setTeamSize(e.target.value)}>
                <option value="1">انفرادی</option>
                {Array.from(
                  new Set(formats.map((f) => f.teamSize).filter((n): n is number => !!n && n > 1)),
                ).map((n) => (
                  <option key={n} value={n}>
                    {faNumber(n)} نفره
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>ظرفیت {teamSize === "1" ? "بازیکنان" : "تیم‌ها"}</span>
              <input
                inputMode="numeric"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
              />
            </label>
            <label>
              <span>تعداد بازی هر رویارویی</span>
              <select>
                <option>یک بازی</option>
              </select>
            </label>
            {teamSize === "2" && (
              <p className="col-span-full text-secondary">
                {faNumber(Number(normalizeDigits(capacity)))} تیم دونفره ={" "}
                {faNumber(Number(normalizeDigits(capacity)) * 2)} بازیکن
              </p>
            )}
            {full && (
              <>
                <label className="col-span-full">
                  <span>قوانین مسابقه</span>
                  <textarea value={rules} onChange={(e) => setRules(e.target.value)} />
                </label>
              </>
            )}
          </div>
        )}
        {step === 1 && (
          <div className="space-y-5">
            <label className="review-label">
              <Clock size={16} /> شروع مسابقه · به وقت تهران
            </label>
            <div className="review-segments">
              {([10, 30, "custom"] as const).map((p) => (
                <Button
                  key={p}
                  variant={preset === p ? "default" : "outline"}
                  onClick={() => {
                    setPreset(p);
                    if (p !== "custom") {
                      const now = Date.now();
                      setCreatedAt(now);
                      setSchedule(quickSchedule(now, p));
                    }
                  }}
                >
                  {p === "custom" ? "زمان دلخواه" : `${faNumber(p)} دقیقه دیگر`}
                </Button>
              ))}
            </div>
            {preset === "custom" ? (
              <JalaliDateInput label="تاریخ و ساعت شروع" value={custom} onChange={setCustom} />
            ) : (
              <div className="schedule-preview">
                <span>
                  پایان ثبت‌نام <b>{tehranTime(schedule.registrationClosesAt)}</b>
                </span>
                <span>
                  شروع حضور <b>{tehranTime(schedule.checkInOpensAt)}</b>
                </span>
                <span>
                  شروع مسابقه <b>{tehranTime(schedule.startsAt)}</b>
                </span>
              </div>
            )}
            <div className="review-form-grid">
              <label>
                <span>
                  <Coins size={16} /> ورودی هر بازیکن
                </span>
                <label className="review-check">
                  <input
                    type="checkbox"
                    checked={free}
                    onChange={(e) => setFree(e.target.checked)}
                  />{" "}
                  بدون ورودی
                </label>
                {!free && (
                  <div className="money-field">
                    <input
                      aria-label="مبلغ ورودی"
                      inputMode="numeric"
                      value={fee}
                      onChange={(e) => setFee(e.target.value)}
                    />
                    <span>تومان</span>
                  </div>
                )}
              </label>
              <label>
                <span>
                  <Trophy size={16} /> جایزه
                </span>
                <label className="review-check">
                  <input
                    type="checkbox"
                    checked={noPrize}
                    onChange={(e) => setNoPrize(e.target.checked)}
                  />{" "}
                  بدون جایزه
                </label>
                {!noPrize && (
                  <div className="money-field">
                    <input
                      aria-label="مبلغ جایزه"
                      inputMode="numeric"
                      value={prize}
                      onChange={(e) => setPrize(e.target.value)}
                    />
                    <span>تومان</span>
                  </div>
                )}
              </label>
            </div>
          </div>
        )}
        {step === 1 && !noPrize && (
          <div className="filter-grid">
            <label>
              جایزه نفر دوم (اختیاری)
              <input
                inputMode="numeric"
                value={secondPrize}
                onChange={(e) => setSecondPrize(e.target.value)}
              />
            </label>
            <label>
              جایزه نفر سوم (اختیاری)
              <input
                inputMode="numeric"
                value={thirdPrize}
                onChange={(e) => setThirdPrize(e.target.value)}
              />
            </label>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <div className="public-preview">
              <span className="review-eyebrow">خلاصه مسابقه</span>
              <h3>{title}</h3>
              <p>
                {game} · {platform} · تک‌حذفی
              </p>
              <p>
                <CalendarDays size={16} />
                {tehranDate(schedule.startsAt)}، ساعت {tehranTime(schedule.startsAt)} · به وقت تهران
              </p>
              <div className="flex flex-wrap gap-5">
                <span>
                  {faNumber(Number(normalizeDigits(capacity)))}{" "}
                  {teamSize === "1" ? "بازیکن" : "تیم"}
                </span>
                <span>{free ? "بدون ورودی" : money(parseMoney(fee))}</span>
                <span>{noPrize ? "بدون جایزه" : money(parseMoney(prize))}</span>
              </div>
            </div>
            <div className="review-info">
              پیش از انتشار، اطلاعات مسابقه و هزینه یا اعتبار قابل استفاده را در بخش مالی بررسی
              کنید.
            </div>
            <Button variant="outline" onClick={refreshTime}>
              <RefreshCw /> محاسبه دوباره زمان‌ها
            </Button>
            <p className="text-sm text-muted-foreground">
              زمان انتخاب‌شده:{" "}
              {isoToJalaliInput(schedule.startsAt).replace(
                /\d/g,
                (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)] ?? d,
              )}{" "}
              · به وقت تهران
            </p>
          </div>
        )}
        {error && (
          <p role="alert" className="review-error">
            {error}
          </p>
        )}
        <div className="create-footer">
          {step > 0 ? (
            <Button
              variant="ghost"
              onClick={() => {
                setStep(step - 1);
                setError("");
              }}
            >
              <ArrowRight /> قبلی
            </Button>
          ) : (
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              انصراف
            </Button>
          )}
          <div className="flex gap-2">
            {step === 2 ? (
              <>
                <Button variant="outline" disabled={pending} onClick={() => void save(true)}>
                  <Save /> ذخیره پیش‌نویس
                </Button>
                <Button disabled={pending} onClick={() => void save(false)}>
                  <Check /> انتشار مسابقه
                </Button>
              </>
            ) : (
              <Button onClick={next}>
                ادامه <ArrowLeft />
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
