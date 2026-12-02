import { useState, useEffect } from "react";
import { Trophy, Shuffle, ArrowLeft, RefreshCw, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEvent } from "./use-event";
import { useReview } from "./review-context";
import { organizerRequest } from "@/lib/organizer-api";
import { faNumber } from "@/lib/organizer-review/rules";
export function Bracket({ tournamentId }: { tournamentId?: string } = {}) {
  const { rawEvents } = useReview();
  const [selected, setSelected] = useState(tournamentId || "");
  useEffect(() => {
    if (tournamentId) setSelected(tournamentId);
  }, [tournamentId]);
  const state = useEvent(selected);
  const [order, setOrder] = useState<string[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  useEffect(() => {
    setOrder(
      state.participants
        .filter((p) => p.status === "confirmed" && p.checkedIn)
        .map((p) => p.registrationId),
    );
    setConfirmed(false);
  }, [state.participants]);
  const label = (id: string) => {
    const p = state.participants.find((p) => p.registrationId === id);
    return p?.teamName || p?.name || id;
  };
  const t = state.data?.tournament;
  const rounds = state.bracket?.rounds || [];
  const latest = rounds[rounds.length - 1];
  function shuffle() {
    const next = [...order];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setOrder(next);
    setConfirmed(false);
  }
  function move(index: number, offset: number) {
    const next = [...order];
    const target = index + offset;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
    setConfirmed(false);
  }
  return (
    <>
      {!tournamentId && (
        <div className="page-heading">
          <h1>جدول بازی‌ها</h1>
          <select
            className="review-input"
            aria-label="انتخاب مسابقه"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          >
            <option value="">انتخاب مسابقه</option>
            {rawEvents.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </select>
        </div>
      )}
      {state.error && (
        <p role="alert" className="review-info text-destructive">
          {state.error}
        </p>
      )}
      <div className="draw-methods">
        <Button
          variant="outline"
          disabled={!selected || state.busy || state.loading}
          onClick={() => void state.load()}
        >
          <RefreshCw />
          تازه‌سازی جدول
        </Button>
        {state.bracketReady && state.participantsReady && !rounds.length && (
          <Button disabled={!state.canEdit || state.busy || order.length < 2} onClick={shuffle}>
            <Shuffle />
            چیدمان تصادفی
          </Button>
        )}
      </div>
      {!selected ? (
        <div className="review-empty">یک مسابقه انتخاب کنید.</div>
      ) : state.loading ? (
        <div role="status" className="review-empty">
          در حال دریافت جدول…
        </div>
      ) : !state.bracketReady || (!rounds.length && !state.participantsReady) ? (
        <div className="review-empty">اطلاعات جدول یا بازیکنان دریافت نشد؛ پیش از ساخت جدول، صفحه را تازه کنید.</div>
      ) : !rounds.length ? (
        <section className="settings-band">
          <h2>چیدمان جدول حذفی</h2>
          <p>
            {faNumber(order.length)} ثبت‌نام قطعی با حضور ثبت‌شده؛ استراحت‌های دور اول بر اساس ترتیب
            نهایی تعیین می‌شوند.
          </p>
          <div className="manual-order">
            {order.map((id, i) => (
              <div key={id}>
                <span>
                  {faNumber(i + 1)}. {label(id)}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`بالا بردن ${label(id)}`}
                    disabled={!state.canEdit || state.busy || i === 0}
                    onClick={() => move(i, -1)}
                  >
                    ↑
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`پایین بردن ${label(id)}`}
                    disabled={!state.canEdit || state.busy || i === order.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    ↓
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <label className="flex gap-2">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
            />
            حضور و چیدمان را بررسی کردم؛ جدول پس از ثبت ثابت می‌شود.
          </label>
          <Button
            className="mt-4"
            disabled={
              !state.canEdit ||
              state.busy ||
              !confirmed ||
              !state.bracketReady || !state.participantsReady ||
              order.length < 2 ||
              !t ||
              !["registration_closed", "check_in"].includes(t.lifecycle)
            }
            onClick={() =>
              void state.act(() =>
                organizerRequest(`center-admin/tournaments/${selected}/bracket/`, "POST", {
                  command: "seed",
                  registrationIds: order,
                }),
              )
            }
          >
            <CheckCircle2 />
            تأیید و ساخت جدول
          </Button>
        </section>
      ) : (
        <>
          <div className="bracket-scroll">
            <div
              className="bracket-board"
              style={{
                gridTemplateColumns: `repeat(${rounds.length},220px)`,
                minWidth: rounds.length * 260,
              }}
            >
              {rounds.map((round, index) => (
                <section className={`bracket-round round-${index}`} key={round.number}>
                  <h3>{round.title}</h3>
                  <div>
                    {round.matches.map((m) => (
                      <article className="bracket-match" key={m.id}>
                        <span>
                          {m.placement
                            ? "رده‌بندی"
                            : m.state === "completed"
                              ? "نتیجه نهایی"
                              : m.matchState === "live"
                                ? "در حال بازی"
                                : "بازی حذفی"}
                        </span>
                        <p>
                          <strong>{m.sideA?.name || "—"}</strong>
                          <b>{m.scoreA === null ? "—" : faNumber(m.scoreA)}</b>
                        </p>
                        <p>
                          <strong>{m.sideB?.name || "استراحت"}</strong>
                          <b>{m.scoreB === null ? "—" : faNumber(m.scoreB)}</b>
                        </p>
                      </article>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
          {state.bracket?.standings.complete ? (
            <section className="settings-band">
              <h2>
                <Trophy className="inline text-primary" /> رتبه‌های نهایی
              </h2>
              {state.bracket.standings.places.map((p) => (
                <p key={p.place}>
                  رتبهٔ {faNumber(p.place)}: {label(p.registrationId)}
                </p>
              ))}
            </section>
          ) : (
            <Button
              className="mt-4"
              disabled={
                !state.canEdit ||
                state.busy ||
                !latest?.matches.every((m) => m.state === "completed") ||
                t?.lifecycle !== "in_progress"
              }
              onClick={() =>
                void state.act(() =>
                  organizerRequest(`center-admin/tournaments/${selected}/bracket/`, "POST", {
                    command: "next",
                  }),
                )
              }
            >
              ساخت دور بعد <ArrowLeft />
            </Button>
          )}
        </>
      )}
    </>
  );
}
