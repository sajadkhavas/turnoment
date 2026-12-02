import { useState, useEffect, useRef } from "react";
import {
  Users,
  Clock,
  Radio,
  Play,
  Flag,
  Search,
  UserCheck,
  RefreshCw,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useReview } from "./review-context";
import { useEvent } from "./use-event";
import { organizerRequest } from "@/lib/organizer-api";
import { participantsCsv } from "@/lib/organizer-participants-export";
import { faNumber, normalizeDigits } from "@/lib/organizer-review/rules";

function Selection({
  title,
  id,
  onChange,
}: {
  title: string;
  id: string;
  onChange: (id: string) => void;
}) {
  const { rawEvents } = useReview();
  return (
    <div className="page-heading">
      <div>
        <p className="review-eyebrow">همین حالا، در مرکز شما</p>
        <h1>{title}</h1>
      </div>
      <select
        className="review-input"
        value={id}
        onChange={(e) => onChange(e.target.value)}
        aria-label="انتخاب مسابقه"
      >
        <option value="">انتخاب مسابقه</option>
        {rawEvents.map((e) => (
          <option key={e.id} value={e.id}>
            {e.title}
          </option>
        ))}
      </select>
    </div>
  );
}
export function Participants({ tournamentId }: { tournamentId?: string } = {}) {
  const { rawEvents } = useReview();
  const [selected, setSelected] = useState(tournamentId || "");
  useEffect(() => {
    if (tournamentId) setSelected(tournamentId);
  }, [tournamentId]);
  const state = useEvent(selected);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const people = state.participants;
  const t = state.data?.tournament;
  const shown = people.filter(
    (p) =>
      `${p.name} ${p.teamName}`.toLocaleLowerCase().includes(q.trim().toLocaleLowerCase()) &&
      (filter === "all" ||
        (filter === "cancelled"
          ? p.status === "cancelled"
          : p.status === "confirmed" && (filter === "present" ? p.checkedIn : !p.checkedIn))),
  );
  const eligible =
    !!t &&
    ["check_in", "registration_closed", "upcoming"].includes(t.lifecycle) &&
    !!t.checkInOpensAt &&
    state.now >= Date.parse(t.checkInOpensAt) &&
    state.now < Date.parse(t.startsAt);
  return (
    <>
      {!tournamentId && <Selection title="بازیکنان و حضور" id={selected} onChange={setSelected} />}
      {state.error && (
        <p role="alert" className="review-info text-destructive">
          {state.error}
        </p>
      )}
      <div className="tournament-toolbar">
        <div className="search-field">
          <Search size={18} />
          <input
            placeholder="جست‌وجوی بازیکن یا تیم…"
            aria-label="جست‌وجوی بازیکن"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select
          className="review-input"
          aria-label="فیلتر حضور"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">همه ثبت‌نام‌ها</option>
          <option value="present">حاضر</option>
          <option value="absent">حضور ثبت‌نشده</option>
          <option value="cancelled">لغوشده</option>
        </select>
        <Button
          variant="outline"
          disabled={!selected || state.busy || state.loading}
          onClick={() => void state.load()}
        >
          <RefreshCw />
          تازه‌سازی
        </Button>
        <Button
          variant="outline"
          disabled={!people.length}
          onClick={() => {
            const url = URL.createObjectURL(
              new Blob([participantsCsv(people)], { type: "text/csv;charset=utf-8" }),
            );
            const a = document.createElement("a");
            a.href = url;
            a.download = "participants.csv";
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          }}
        >
          <Download />
          خروجی
        </Button>
      </div>
      <div className="desk-summary">
        <span>
          <Users />
          {state.participantsReady ? faNumber(people.filter((p) => p.status === "confirmed").length) : "—"} ثبت‌نام قطعی
        </span>
        <span>
          <UserCheck />
          {state.participantsReady ? faNumber(people.filter((p) => p.status === "confirmed" && p.checkedIn).length) : "—"} حاضر
        </span>
        <span>
          <Clock />
          {state.participantsReady ? faNumber(people.filter((p) => p.status === "confirmed" && !p.checkedIn).length) : "—"} حضور
          ثبت‌نشده
        </span>
      </div>
      {!selected ? (
        <div className="review-empty">
          {rawEvents.length ? "یک مسابقه انتخاب کنید." : "هنوز مسابقه‌ای ثبت نشده است."}
        </div>
      ) : state.loading ? (
        <div role="status" className="review-empty">
          در حال دریافت…
        </div>
      ) : !state.participantsReady ? (
        <div className="review-empty">فهرست بازیکنان دریافت نشد؛ تازه‌سازی کنید.</div>
      ) : (
        <div className="participant-list">
          {shown.map((p) => (
            <article key={p.registrationId}>
              <span className="user-avatar">{(p.teamName || p.name).slice(0, 1)}</span>
              <div>
                <strong>{p.teamName || p.name}</strong>
                <small>
                  {p.status === "cancelled"
                    ? "ثبت‌نام لغوشده"
                    : p.checkedIn
                      ? "حضور ثبت شده"
                      : "ثبت‌نام قطعی"}
                </small>
              </div>
              <span className={`status-pill ${p.checkedIn ? "open" : "draft"}`}>
                {p.checkedIn ? "حاضر" : "حضور ثبت‌نشده"}
              </span>
              <Button
                variant="outline"
                disabled={
                  !state.canEdit ||
                  state.busy ||
                  p.checkedIn ||
                  p.status !== "confirmed" ||
                  !eligible
                }
                onClick={() =>
                  void state.act(() =>
                    organizerRequest(
                      `center-admin/tournaments/${selected}/participants/${p.registrationId}/check-in/`,
                      "POST",
                      {},
                    ),
                  )
                }
              >
                <UserCheck />
                ثبت حضور
              </Button>
            </article>
          ))}
          {!shown.length && <div className="review-empty">بازیکنی در این فهرست نیست.</div>}
        </div>
      )}
      {selected && !eligible && (
        <p className="review-info">ثبت حضور در بازهٔ اعلام حضور و پیش از شروع مسابقه فعال می‌شود.</p>
      )}
    </>
  );
}
export function Operations({ tournamentId }: { tournamentId?: string } = {}) {
  const [selected, setSelected] = useState(tournamentId || "");
  useEffect(() => {
    if (tournamentId) setSelected(tournamentId);
  }, [tournamentId]);
  const state = useEvent(selected);
  const [scoreId, setScoreId] = useState("");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [scoreError, setScoreError] = useState("");
  const scoreKey = useRef("");
  const [stations, setStations] = useState<{ stationId: string; code: string; state: string }[]>(
    [],
  );
  const [staff, setStaff] = useState<{ userId: string; name?: string; active: boolean }[]>([]);
  useEffect(() => {
    let active = true;
    setStations([]);
    setStaff([]);
    if (!state.data?.centerId || !state.canEdit) return;
    Promise.all([
      organizerRequest(`center-admin/centers/${state.data.centerId}/stations/`),
      organizerRequest(`center-admin/centers/${state.data.centerId}/staff/`),
    ])
      .then(([s, p]) => {
        if (active) {
          setStations((s as { items: typeof stations }).items);
          setStaff((p as { items: typeof staff }).items);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [state.data?.centerId, state.canEdit]);
  const matches =
    state.bracket?.rounds
      .flatMap((r) => r.matches.map((m) => ({ ...m, round: r.title })))
      .filter((m) => !!m.matchId) || [];
  const chosen = matches.find((m) => m.id === scoreId);
  const live = state.data?.tournament.lifecycle === "in_progress";
  function openScore(id: string) {
    setScoreId(id);
    setA("");
    setB("");
    setConfirmed(false);
    setScoreError("");
    scoreKey.current = crypto.randomUUID();
  }
  async function save() {
    if (!chosen || !confirmed || !live || !state.canEdit || !state.bracketReady) return;
    const sa = Number(normalizeDigits(a)),
      sb = Number(normalizeDigits(b));
    if (
      !a.trim() ||
      !b.trim() ||
      !Number.isSafeInteger(sa) ||
      !Number.isSafeInteger(sb) ||
      sa < (chosen.minScore ?? 0) ||
      sb < (chosen.minScore ?? 0) ||
      (chosen.maxScore != null && (sa > chosen.maxScore || sb > chosen.maxScore)) ||
      sa === sb
    ) {
      setScoreError("نتیجهٔ کامل، بدون تساوی و مطابق محدوده امتیاز بازی وارد کنید.");
      return;
    }
    const ok = await state.act(() =>
      organizerRequest(
        `venue-results/${state.data?.tournament.centerKey}/${chosen.matchId}/`,
        "POST",
        { revision: chosen.revision, scoreA: sa, scoreB: sb },
        { "Idempotency-Key": scoreKey.current },
      ),
    );
    if (ok) setScoreId("");
  }
  return (
    <>
      {!tournamentId && <Selection title="میز روز مسابقه" id={selected} onChange={setSelected} />}
      {state.error && (
        <p role="alert" className="review-info text-destructive">
          {state.error}
        </p>
      )}
      <div className="desk-summary">
        <span>
          <Users />
          {state.participantsReady ? faNumber(
            state.participants.filter((p) => p.checkedIn && p.status === "confirmed").length,
          ) : "—"}{" "}
          حاضر
        </span>
        <span>
          <Clock />
          {state.participantsReady ? faNumber(
            state.participants.filter((p) => !p.checkedIn && p.status === "confirmed").length,
          ) : "—"}{" "}
          حضور ثبت‌نشده
        </span>
        <span>
          <Radio />
          {state.bracketReady ? faNumber(matches.filter((m) => m.matchState === "live").length) : "—"} بازی در جریان
        </span>
        <Button
          variant="ghost"
          disabled={!selected || state.busy || state.loading}
          onClick={() => void state.load()}
        >
          <RefreshCw />
          تازه‌سازی
        </Button>
      </div>
      {!selected ? (
        <div className="review-empty">برای اجرا یک مسابقه انتخاب کنید.</div>
      ) : state.loading ? (
        <div role="status" className="review-empty">
          در حال دریافت بازی‌ها…
        </div>
      ) : !state.bracketReady ? (
        <div className="review-empty">جدول بازی‌ها دریافت نشد؛ تازه‌سازی کنید.</div>
      ) : (
        <div className="desk-columns">
          {[
            { key: "ready", title: "آماده شروع", icon: Play },
            { key: "live", title: "در حال بازی", icon: Radio },
            { key: "result", title: "ثبت نتیجه", icon: Flag },
          ].map((col) => (
            <section className="desk-column" key={col.key}>
              <h2>
                <col.icon size={18} />
                {col.title}
              </h2>
              {matches
                .filter((m) =>
                  col.key === "result"
                    ? ["awaiting-result", "awaiting-confirmation"].includes(m.matchState || "")
                    : m.matchState === col.key,
                )
                .map((m) => (
                  <article className="match-operation" key={m.id}>
                    <span className="match-number">
                      {m.round} · {m.placement ? "رده‌بندی" : "بازی حذفی"}
                    </span>
                    <div className="match-sides">
                      <strong>{m.sideA?.name}</strong>
                      <span>در برابر</span>
                      <strong>{m.sideB?.name}</strong>
                    </div>
                    <div className="match-assignments">
                      <label>
                        ایستگاه
                        <select
                          aria-label={`ایستگاه بازی ${m.sideA?.name}`}
                          value={m.stationId || ""}
                          disabled={state.busy || !state.canEdit || m.matchState !== "ready"}
                          onChange={(e) =>
                            void state.act(() =>
                              organizerRequest(
                                `center-admin/bracket-matches/${m.id}/assignment/`,
                                "POST",
                                {
                                  revision: m.revision,
                                  stationId: e.target.value || null,
                                  refereeId: m.refereeId || null,
                                },
                              ),
                            )
                          }
                        >
                          <option value="">تعیین نشده</option>
                          {stations
                            .filter((s) => s.state === "active" || s.stationId === m.stationId)
                            .map((s) => (
                              <option key={s.stationId} value={s.stationId}>
                                {s.code}
                              </option>
                            ))}
                        </select>
                      </label>
                      <label>
                        مسئول بازی
                        <select
                          aria-label={`مسئول بازی ${m.sideA?.name}`}
                          value={m.refereeId || ""}
                          disabled={state.busy || !state.canEdit || m.matchState !== "ready"}
                          onChange={(e) =>
                            void state.act(() =>
                              organizerRequest(
                                `center-admin/bracket-matches/${m.id}/assignment/`,
                                "POST",
                                {
                                  revision: m.revision,
                                  stationId: m.stationId || null,
                                  refereeId: e.target.value || null,
                                },
                              ),
                            )
                          }
                        >
                          <option value="">تعیین نشده</option>
                          {staff
                            .filter((p) => p.active || p.userId === m.refereeId)
                            .map((p) => (
                              <option key={p.userId} value={p.userId}>
                                {p.name || p.userId}
                              </option>
                            ))}
                        </select>
                      </label>
                    </div>
                    {m.matchState === "live" && (
                      <Button
                        variant="outline"
                        disabled={state.busy || !state.canEdit}
                        onClick={() =>
                          void state.act(() =>
                            organizerRequest(`center-admin/bracket-matches/${m.id}/`, "POST", {
                              command: m.paused ? "resume" : "pause",
                              revision: m.revision,
                            }),
                          )
                        }
                      >
                        {m.paused ? "ادامه بازی" : "توقف موقت"}
                      </Button>
                    )}
                    <Button
                      disabled={state.busy || !state.canEdit || !live || !!m.paused}
                      onClick={() =>
                        col.key === "result"
                          ? openScore(m.id)
                          : void state.act(() =>
                              organizerRequest(`center-admin/bracket-matches/${m.id}/`, "POST", {
                                command: col.key === "ready" ? "start" : "finish",
                                revision: m.revision,
                              }),
                            )
                      }
                    >
                      {col.key === "ready"
                        ? "شروع بازی"
                        : col.key === "live"
                          ? "پایان بازی"
                          : "ثبت نتیجه نهایی"}
                    </Button>
                  </article>
                ))}
            </section>
          ))}
        </div>
      )}
      {selected && state.bracketReady && !matches.length && !state.loading && (
        <div className="review-empty">
          پس از ثبت حضور و ساخت جدول، بازی‌ها در این بخش نمایش داده می‌شوند.
        </div>
      )}
      <Dialog
        open={!!scoreId}
        onOpenChange={(open) => {
          if (!state.busy && !open) setScoreId("");
        }}
      >
        <DialogContent className="review-dialog" dir="rtl">
          <DialogTitle>ثبت نتیجهٔ نهایی</DialogTitle>
          <DialogDescription>
            نتیجه را بررسی کنید؛ تأیید شما نتیجهٔ رسمی مسابقه را ثبت می‌کند.
          </DialogDescription>
          <div className="filter-grid">
            <label>
              {chosen?.sideA?.name}
              <input
                inputMode="numeric"
                value={a}
                onChange={(e) => setA(e.target.value)}
                aria-label="امتیاز بازیکن اول"
              />
            </label>
            <label>
              {chosen?.sideB?.name}
              <input
                inputMode="numeric"
                value={b}
                onChange={(e) => setB(e.target.value)}
                aria-label="امتیاز بازیکن دوم"
              />
            </label>
          </div>
          <label className="flex gap-2">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
            />
            نتیجه را با هر دو شرکت‌کننده بررسی کردم.
          </label>
          {(scoreError || state.error) && <p role="alert">{scoreError || state.error}</p>}
          <Button disabled={!confirmed || state.busy} onClick={() => void save()}>
            تأیید و ثبت نتیجه
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
