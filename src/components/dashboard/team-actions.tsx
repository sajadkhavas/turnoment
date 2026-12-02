import { useEffect, useRef, useState } from "react";
import { getDataAdapterMode } from "@/lib/data-adapter";
import type { PlayerTeamsPageData } from "@/lib/player-teams-contract";
import { playerCommands, type PendingTeamInvite } from "@/lib/player-commands";

const inputClass = "rounded-xl border border-border bg-background p-3 text-sm";
const buttonClass =
  "rounded-xl border border-primary bg-primary/10 px-4 py-3 text-sm font-bold disabled:opacity-50";
export function TeamActions({
  data,
  onChanged,
}: {
  data: PlayerTeamsPageData;
  onChanged: () => Promise<void>;
}) {
  const [invites, setInvites] = useState<PendingTeamInvite[]>([]);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const live = getDataAdapterMode() === "api";
  useEffect(() => {
    let active = true;
    if (live)
      playerCommands
        .invites()
        .then((items) => {
          if (active) setInvites(items);
        })
        .catch(() => {
          if (active) setError("دریافت دعوت‌های تیم انجام نشد؛ دوباره تلاش کن.");
        });
    return () => {
      active = false;
    };
  }, [live]);
  async function act(work: () => Promise<unknown>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await work();
      await onChanged();
      setInvites(await playerCommands.invites());
      setMessage("عملیات تیم با موفقیت ثبت شد.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "ثبت انجام نشد؛ فهرست را تازه کن.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const team = data.selectedTeam;
  if (!live) return null;
  return (
    <section
      className="mb-6 space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-5"
      dir="rtl"
    >
      <h2 className="text-xl font-bold">مدیریت تیم و دعوت‌ها</h2>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      <p className="text-sm">برای دریافت دعوت، شناسه حساب خودت را به کاپیتان بده:</p>
      <code className="block break-all text-sm" dir="ltr">
        {data.player.playerId}
      </code>
      <form
        className="flex flex-wrap gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const name = String(new FormData(form).get("name"));
          void act(async () => {
            await playerCommands.createTeam(name);
            form.reset();
          });
        }}
      >
        <label className="flex flex-1 flex-col gap-2 text-sm">
          نام تیم جدید
          <input className={inputClass} name="name" required maxLength={120} />
        </label>
        <button className={buttonClass} disabled={busy}>
          ساخت تیم
        </button>
      </form>
      <h3 className="font-bold">دعوت‌های دریافتی</h3>
      {!invites.length && (
        <p className="text-sm text-muted-foreground">دعوت در انتظاری وجود ندارد.</p>
      )}
      {invites.map((i) => (
        <div
          key={i.inviteId}
          className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-3"
        >
          <span>{i.teamName}</span>
          <button
            className={buttonClass}
            disabled={busy}
            onClick={() => void act(() => playerCommands.respond(i.inviteId, "accept"))}
          >
            پذیرش
          </button>
          <button
            className={buttonClass}
            disabled={busy}
            onClick={() => void act(() => playerCommands.respond(i.inviteId, "decline"))}
          >
            رد دعوت
          </button>
        </div>
      ))}
      {team && (
        <div className="space-y-4 border-t border-border pt-4">
          <h3 className="font-bold">عملیات {team.name}</h3>
          {team.currentPlayerRole === "captain" ? (
            <>
              <form
                className="flex flex-wrap gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const playerId = String(new FormData(e.currentTarget).get("playerId"));
                  void act(() => playerCommands.invite(team.teamId, playerId));
                }}
              >
                <label className="flex flex-1 flex-col gap-2 text-sm">
                  شناسه حساب بازیکن
                  <input className={inputClass} name="playerId" required dir="ltr" />
                </label>
                <button className={buttonClass} disabled={busy}>
                  ارسال دعوت
                </button>
              </form>
              <form
                className="flex flex-wrap gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const target = String(new FormData(e.currentTarget).get("playerId"));
                  if (
                    window.confirm(
                      "کاپیتانی به این عضو واگذار شود؟ پس از تأیید، دسترسی کاپیتان به او منتقل می‌شود.",
                    )
                  )
                    void act(() => playerCommands.transferCaptain(team.teamId, target));
                }}
              >
                <label className="flex flex-1 flex-col gap-2 text-sm">
                  واگذاری کاپیتانی به عضو
                  <select className={inputClass} name="playerId" required>
                    <option value="">انتخاب عضو از صفحه فعلی فهرست</option>
                    {team.roster
                      .filter((m) => m.playerId !== data.player.playerId)
                      .map((m) => (
                        <option key={m.playerId} value={m.playerId}>
                          {m.gamerTag}
                        </option>
                      ))}
                  </select>
                </label>
                <button className={buttonClass} disabled={busy}>
                  واگذاری کاپیتانی
                </button>
              </form>
              <p className="text-sm text-muted-foreground">
                کاپیتان برای خروج باید ابتدا کاپیتانی را واگذار کند. اعضای دیگر را می‌توانی با
                صفحه‌بندی فهرست انتخاب کنی.
              </p>
            </>
          ) : (
            <button
              className={buttonClass}
              disabled={busy}
              onClick={() => {
                if (window.confirm(`از تیم ${team.name} خارج شوی؟`))
                  void act(() => playerCommands.leave(team.teamId));
              }}
            >
              خروج از تیم
            </button>
          )}
        </div>
      )}
    </section>
  );
}

