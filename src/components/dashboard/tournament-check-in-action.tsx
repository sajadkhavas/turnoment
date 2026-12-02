import { useRef, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { playerCommands } from "@/lib/player-commands";
import { getDataAdapterMode } from "@/lib/data-adapter";
export function TournamentCheckInAction({ tournamentId }: { tournamentId: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [completed, setCompleted] = useState(false);
  const lock = useRef(false);
  const router = useRouter();
  async function submit() {
    if (lock.current || completed) return;
    lock.current = true;
    setBusy(true);
    setMessage("");
    try {
      const action = await playerCommands.checkIn(tournamentId);
      if (action.outcome === "completed") {
        setCompleted(true);
        setMessage("حضور شما ثبت شد.");
        await router.invalidate();
      } else
        setMessage(
          action.reason === "not_registered"
            ? "ثبت‌نام قطعی برای این مسابقه پیدا نشد."
            : "اکنون زمان ثبت حضور نیست؛ زمان مسابقه را بررسی کن.",
        );
    } catch {
      setMessage("ثبت حضور تأیید نشد؛ اتصال یا نشست را بررسی و دوباره تلاش کن.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => void submit()}
        disabled={busy || completed || getDataAdapterMode() !== "api"}
        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-warning px-4 text-sm font-black text-background disabled:opacity-50"
      >
        {busy ? "در حال ثبت…" : completed ? "حضور ثبت شد" : "ثبت حضور در مسابقه"}
      </button>
      {message && (
        <p role="status" className="max-w-64 text-xs leading-6">
          {message}
        </p>
      )}
    </div>
  );
}

