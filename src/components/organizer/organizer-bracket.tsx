import { useRef, useState } from "react";
import { z } from "zod";
import { bracketSchema, participantsSchema } from "@/lib/organizer-bracket-contract";
import { organizerRequest, type OrganizerTournament } from "@/lib/organizer-api";

const button = "rounded-xl border border-primary px-3 py-2 text-sm disabled:opacity-50";
export function OrganizerBracket({
  tournament: t,
  canEdit,
}: {
  tournament: OrganizerTournament;
  canEdit: boolean;
}) {
  const [data, setData] = useState<z.infer<typeof bracketSchema> | null>(null);
  const [people, setPeople] = useState<z.infer<typeof participantsSchema>["items"]>([]);
  const [order, setOrder] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const path = `center-admin/tournaments/${t.id}/bracket/`;
  async function load() {
    const [b, p] = await Promise.all([
      organizerRequest(path),
      organizerRequest(`center-admin/tournaments/${t.id}/participants/`),
    ]);
    const players = participantsSchema.parse(p).items;
    setData(bracketSchema.parse(b));
    setPeople(players);
    setOrder(
      players.filter((p) => p.checkedIn && p.status === "confirmed").map((p) => p.registrationId),
    );
    setConfirmed(false);
  }
  async function action(work?: () => Promise<unknown>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      if (work) await work();
      await load();
    } catch {
      setError(
        "عملیات جدول انجام نشد؛ حضور بازیکنان، وضعیت مسابقه و نتیجه‌های نهایی یا اعتراض‌های باز را بررسی و فهرست را تازه کن.",
      );
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }
  const name = (id: string) => {
    const p = people.find((p) => p.registrationId === id);
    return p?.teamName || p?.name || id;
  };
  function move(index: number, direction: number) {
    const next = [...order];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
    setConfirmed(false);
  }
  return (
    <details
      className="space-y-4 rounded-xl border border-border p-4"
      onToggle={(e) => {
        if (e.currentTarget.open && !data) void action();
      }}
    >
      <summary className="cursor-pointer font-bold">جدول حذفی، بازی‌ها و رتبه‌های نهایی</summary>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <button type="button" className={button} disabled={busy} onClick={() => void action()}>
        تازه‌کردن وضعیت بازی‌ها
      </button>
      {data && !data.rounds.length && (
        <div className="space-y-3">
          <p>
            فقط ثبت‌نام‌های قطعی با حضور ثبت‌شده وارد جدول می‌شوند. چیدمان زیر را بررسی کن؛ برای
            رساندن تعداد به توان دو، نفرات ابتدای فهرست در دور اول استراحت می‌گیرند. پس از ساخت،
            چیدمان ثابت است.
          </p>
          <ol className="space-y-2">
            {order.map((id, i) => (
              <li key={id} className="flex flex-wrap items-center gap-3">
                <span>
                  {i + 1}. {name(id)}
                </span>
                {canEdit && (
                  <>
                    <button
                      className={button}
                      type="button"
                      aria-label={`بالا بردن ${name(id)}`}
                      disabled={busy || i === 0}
                      onClick={() => move(i, -1)}
                    >
                      ↑
                    </button>
                    <button
                      className={button}
                      type="button"
                      aria-label={`پایین بردن ${name(id)}`}
                      disabled={busy || i === order.length - 1}
                      onClick={() => move(i, 1)}
                    >
                      ↓
                    </button>
                  </>
                )}
              </li>
            ))}
          </ol>
          {canEdit && (
            <>
              <button type="button" className={button} disabled={busy || order.length < 2}
                onClick={() => {
                  const shuffled = [...order];
                  for (let i = shuffled.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
                  }
                  setOrder(shuffled); setConfirmed(false);
                }}>
                چیدمان خودکار تصادفی
              </button>
              <label className="flex gap-2">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                />
                حضور و ترتیب بازیکنان را بررسی کردم و ساخت جدول حذفی را تأیید می‌کنم.
              </label>
              <button
                type="button"
                className={button}
                disabled={
                  busy ||
                  !confirmed ||
                  order.length < 2 ||
                  !["registration_closed", "check_in"].includes(t.lifecycle)
                }
                onClick={() =>
                  void action(() =>
                    organizerRequest(path, "POST", { command: "seed", registrationIds: order }),
                  )
                }
              >
                ساخت جدول و Matchهای رسمی
              </button>
            </>
          )}
        </div>
      )}
      {data?.rounds.map((round) => (
        <section className="space-y-3" key={round.number}>
          <h3 className="font-bold">دور {round.number}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {round.matches.map((m) => (
              <article key={m.id} className="space-y-2 rounded-xl border border-border p-3">
                <h4>{m.placement ? "تعیین رتبه سوم" : "بازی حذفی"}</h4>
                <p>
                  {m.sideA?.name || "—"}{" "}
                  <strong>
                    {m.scoreA ?? "—"} : {m.scoreB ?? "—"}
                  </strong>{" "}
                  {m.sideB?.name || "استراحت"}
                </p>
                <p>
                  {m.state === "completed"
                    ? "نتیجه نهایی"
                    : m.state === "cancelled"
                      ? "لغو شده؛ نیاز به تعیین تکلیف"
                      : m.matchState === "disputed"
                        ? "اعتراض در بررسی مدیریت"
                        : m.matchState === "awaiting-confirmation"
                          ? "در انتظار تأیید حریف"
                          : m.matchState === "awaiting-result"
                            ? "در انتظار ثبت نتیجه توسط بازیکن"
                            : m.matchState === "live"
                              ? "در حال بازی"
                              : "آماده شروع"}
                </p>
                {m.winnerRegistrationId && <p>برنده: {name(m.winnerRegistrationId)}</p>}
                {canEdit &&
                  t.lifecycle === "in_progress" &&
                  m.matchId &&
                  ["ready", "live", "cancelled"].includes(m.matchState || "") && (
                    <button
                      className={button}
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        const command =
                          m.matchState === "ready"
                            ? "start"
                            : m.matchState === "live"
                              ? "finish"
                              : "replay";
                        if (
                          command !== "replay" ||
                          window.confirm(
                            "برای بازی لغوشده یک Match جدید ساخته شود؟ پرونده قبلی حفظ می‌شود.",
                          )
                        )
                          void action(() =>
                            organizerRequest(`center-admin/bracket-matches/${m.id}/`, "POST", {
                              command,
                              revision: m.revision,
                            }),
                          );
                      }}
                    >
                      {m.matchState === "ready"
                        ? "شروع بازی"
                        : m.matchState === "live"
                          ? "پایان بازی و بازکردن ثبت نتیجه"
                          : "ساخت بازی تکراری پس از لغو"}
                    </button>
                  )}
              </article>
            ))}
          </div>
        </section>
      ))}
      {data && data.rounds.length > 0 && !data.standings.complete && canEdit && (
        <button
          className={button}
          type="button"
          disabled={busy || t.lifecycle !== "in_progress"}
          onClick={() => void action(() => organizerRequest(path, "POST", { command: "next" }))}
        >
          ساخت دور بعد از برندگان تأییدشده
        </button>
      )}
      {data?.standings.complete && (
        <div className="rounded-xl border border-primary p-3">
          <h3 className="font-bold">رتبه‌های نهایی تأییدشده</h3>
          {data.standings.places.map((p) => (
            <p key={p.place}>
              رتبه {p.place}: {name(p.registrationId)}
            </p>
          ))}
          <p>پس از پایان‌دادن مسابقه، رسید جایزه باید برای همین برنده و رتبه ثبت شود.</p>
        </div>
      )}
    </details>
  );
}

