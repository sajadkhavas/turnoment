import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { useRef, useState } from "react";
import { Download, RefreshCw, Search, Users } from "lucide-react";
import { z } from "zod";
import { participantsSchema } from "@/lib/organizer-bracket-contract";
import { organizerRequest, type OrganizerTournament } from "@/lib/organizer-api";
import { participantsCsv } from "@/lib/organizer-participants-export";

type Participant = z.infer<typeof participantsSchema>["items"][number];
export function TournamentParticipants({
  tournament: t,
  participants,
  loaded,
  loading,
  error,
  onRefresh,
  canEdit,
}: {
  tournament: OrganizerTournament;
  participants: Participant[];
  loaded: boolean;
  loading: boolean;
  error: string;
  onRefresh: () => Promise<void>;
  canEdit: boolean;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [pending, setPending] = useState("");
  const [message, setMessage] = useState("");
  const [mutationError, setMutationError] = useState("");
  const lock = useRef(false);
  const visible = participants.filter(
    (p) =>
      `${p.name} ${p.teamName}`.includes(query.trim()) &&
      (filter === "all" ||
        (filter === "cancelled"
          ? p.status === "cancelled"
          : p.status === "confirmed" &&
            (filter === "confirmed" || (filter === "present" ? p.checkedIn : !p.checkedIn)))),
  );
  const present = participants.filter((p) => p.status === "confirmed" && p.checkedIn).length;
  const now = Date.now();
  const checkInOpen =
    ["check_in", "registration_closed", "upcoming"].includes(t.lifecycle) &&
    !!t.checkInOpensAt &&
    now >= Date.parse(t.checkInOpensAt) &&
    now < Date.parse(t.startsAt);
  const checkIn = async (p: Participant) => {
    if (lock.current) return;
    lock.current = true;
    setPending(p.registrationId);
    setMessage("");
    setMutationError("");
    try {
      const result = z
        .object({
          outcome: z.enum(["completed", "unavailable"]),
          checkedAt: z.string().datetime({ offset: true }).optional(),
          reason: z.string().optional(),
        })
        .parse(
          await organizerRequest(
            `center-admin/tournaments/${t.id}/participants/${p.registrationId}/check-in/`,
            "POST",
            {},
          ),
        );
      if (result.outcome !== "completed" || !result.checkedAt)
        throw new Error("اعلام حضور ثبت نشد؛ بازه زمانی و وضعیت ثبت‌نام را بررسی کن.");
      setMessage(`حضور ${p.teamName || p.name} ثبت شد.`);
      await onRefresh();
    } catch (e) {
      setMutationError(e instanceof Error ? organizerErrorMessage(e) : "ثبت حضور انجام نشد.");
    } finally {
      setPending("");
      lock.current = false;
    }
  };
  const download = () => {
    const url = URL.createObjectURL(
      new Blob([participantsCsv(visible)], { type: "text/csv;charset=utf-8;" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `participants-${t.id}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <section className="space-y-5 rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-bold">
            <Users size={18} className="text-primary" /> شرکت‌کنندگان و حضور
          </h2>
          <p className="mt-2 text-xs text-muted-foreground">
            {loaded
              ? `${participants.filter((p) => p.status === "confirmed").length.toLocaleString("fa-IR")} ثبت‌نام قطعی · ${present.toLocaleString("fa-IR")} حضور ثبت‌شده`
              : "در انتظار دریافت فهرست"}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs disabled:opacity-50"
            disabled={loading || !!pending}
            onClick={() => void onRefresh()}
          >
            <RefreshCw size={14} /> تازه‌سازی
          </button>
          <button
            className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs disabled:opacity-50"
            disabled={!loaded || !visible.length || loading}
            onClick={download}
          >
            <Download size={14} /> خروجی فهرست
          </button>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex flex-1 items-center gap-2 rounded-xl border border-border px-3">
          <Search size={16} className="text-muted-foreground" />
          <input
            aria-label="جست‌وجوی بازیکن یا تیم"
            className="w-full bg-transparent py-3 text-sm outline-none"
            placeholder="نام بازیکن یا تیم…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="فیلتر شرکت‌کنندگان"
          className="rounded-xl border border-border bg-background p-3 text-sm"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {[
            ["all", "همه"],
            ["confirmed", "ثبت‌نام قطعی"],
            ["present", "حاضر"],
            ["absent", "حضور ثبت نشده"],
            ["cancelled", "لغوشده"],
          ].map(([value, label]) => (
            <option value={value} key={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {loading && (
        <p role="status" className="text-sm text-muted-foreground">
          در حال دریافت فهرست…
        </p>
      )}
      {(error || mutationError) && (
        <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {error || mutationError}
        </p>
      )}
      {message && (
        <p role="status" className="rounded-xl bg-primary/10 p-3 text-sm">
          {message}
        </p>
      )}
      {loaded && !error && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[550px] text-right text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground">
                {["بازیکن / نماینده", "تیم", "ثبت‌نام", "حضور", "عملیات"].map((h) => (
                  <th key={h} className="p-3 font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p.registrationId} className="border-t border-border">
                  <td className="p-3">{p.name}</td>
                  <td className="p-3">{p.teamName || "—"}</td>
                  <td className="p-3">{p.status === "confirmed" ? "قطعی" : "لغوشده"}</td>
                  <td className="p-3">
                    <span
                      className={`rounded-lg px-2 py-1 text-xs ${p.checkedIn ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}
                    >
                      {p.checkedIn ? "حاضر" : "ثبت نشده"}
                    </span>
                  </td>
                  <td className="p-3">
                    {canEdit && !p.checkedIn && p.status === "confirmed" ? (
                      <button
                        className="rounded-lg border border-primary/40 px-3 py-2 text-xs text-primary disabled:opacity-40"
                        disabled={!checkInOpen || !!pending || loading}
                        onClick={() => void checkIn(p)}
                      >
                        {pending === p.registrationId ? "در حال ثبت…" : "ثبت حضور"}
                      </button>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!visible.length && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {participants.length
                ? "موردی با این فیلتر پیدا نشد."
                : "هنوز شرکت‌کننده‌ای ثبت نشده است."}
            </p>
          )}
        </div>
      )}
      <p className="text-xs leading-7 text-muted-foreground">
        ثبت‌نام قطعی به معنی تأیید دریافت ورودی نیست. ثبت حضور توسط مالک یا مدیر، فقط در بازه مجاز و
        پیش از شروع مسابقه انجام می‌شود. برای تیم، حضور ثبت‌نام تیم ثبت می‌شود؛ حضور تک‌تک اعضا
        نیست.
      </p>
    </section>
  );
}

