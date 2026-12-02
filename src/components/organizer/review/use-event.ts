import { useEffect, useRef, useState, useCallback } from "react";
import { z } from "zod";
import { organizerRequest, organizerTournamentSchema } from "@/lib/organizer-api";
import { bracketSchema, participantsSchema } from "@/lib/organizer-bracket-contract";
import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { useReview } from "./review-context";
const detailSchema = z.object({
  tournament: organizerTournamentSchema,
  role: z.enum(["owner", "manager", "staff"]),
  centerId: z.string(), centerName: z.string(), paymentInstructions: z.string(),
});
export function useEvent(id: string) {
  const [data, setData] = useState<z.infer<typeof detailSchema>>();
  const [participants, setParticipants] = useState<z.infer<typeof participantsSchema>["items"]>([]);
  const [participantsReady, setParticipantsReady] = useState(false);
  const [bracket, setBracket] = useState<z.infer<typeof bracketSchema>>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now);
  const lock = useRef(false);
  const generation = useRef(0);
  const activeId = useRef(id);
  const { refresh, notify } = useReview();
  const load = useCallback(async () => {
    if (activeId.current !== id) return false;
    if (!id) { setLoading(false); return false; }
    const token = ++generation.current;
    setLoading(true);
    setError("");
    const [detail, people, draw] = await Promise.allSettled([
      organizerRequest(`center-admin/tournaments/${id}/`).then(detailSchema.parse),
      organizerRequest(`center-admin/tournaments/${id}/participants/`).then(participantsSchema.parse),
      organizerRequest(`center-admin/tournaments/${id}/bracket/`).then(bracketSchema.parse),
    ] as const);
    if (token !== generation.current || activeId.current !== id) return false;
    setData(detail.status === "fulfilled" ? detail.value : undefined);
    setParticipants(people.status === "fulfilled" ? people.value.items : []);
    setParticipantsReady(people.status === "fulfilled");
    setBracket(draw.status === "fulfilled" ? draw.value : undefined);
    const errors: string[] = [];
    if (detail.status === "rejected") errors.push("جزئیات مسابقه: " + organizerErrorMessage(detail.reason));
    if (people.status === "rejected") errors.push("بازیکنان: " + organizerErrorMessage(people.reason));
    if (draw.status === "rejected") errors.push("جدول: " + organizerErrorMessage(draw.reason));
    setError(errors.join(" "));
    setLoading(false);
    return errors.length === 0;
  }, [id]);
  useEffect(() => {
    activeId.current = id;
    setData(undefined); setBracket(undefined); setParticipants([]);
    setParticipantsReady(false); setError(""); setLoading(true);
    void load();
    return () => { generation.current++; activeId.current = ""; };
  }, [id, load]);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  async function act(work: () => Promise<unknown>) {
    if (lock.current || loading || activeId.current !== id) return false;
    lock.current = true; setBusy(true); setError("");
    try {
      const result = (await work()) as { outcome?: string; fields?: unknown } | null;
      if (result?.outcome && !["finalized", "completed", "accepted"].includes(result.outcome))
        throw Error("عملیات ثبت نشد؛ زمان، وضعیت و نتیجه را تازه کنید.");
      // A confirmed write is not a failed write just because the next read fails.
      if (activeId.current !== id) return true;
      let refreshed = false;
      try { refreshed = await load(); await refresh(); }
      catch (e) { organizerErrorMessage(e); refreshed = false; }
      if (activeId.current === id) notify(refreshed ? "عملیات ثبت شد." : "عملیات ثبت شد؛ دریافت اطلاعات تازه کامل نشد. پیش از هر اقدام دیگری صفحه را تازه کنید.");
      return true;
    } catch (e) {
      if (activeId.current === id) setError(organizerErrorMessage(e, "ثبت عملیات تأیید نشد. پیش از تکرار، وضعیت مسابقه را تازه کنید."));
      return false;
    } finally { lock.current = false; setBusy(false); }
  }
  return { data, participants, participantsReady, bracket, bracketReady: bracket !== undefined,
    error, loading, busy, now, load, act,
    canEdit: !loading && (data?.role === "owner" || data?.role === "manager") };
}
