import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { z } from "zod";
import { organizerRequest, organizerTournamentSchema } from "@/lib/organizer-api";
import { TournamentWorkspace } from "./center-panel";

const detailSchema = z.object({
  tournament: organizerTournamentSchema,
  role: z.enum(["owner", "manager", "staff"]),
  centerId: z.string().uuid(),
  centerName: z.string(),
  paymentInstructions: z.string(),
});
export function TournamentManagementPage({ id }: { id: string }) {
  const [data, setData] = useState<z.infer<typeof detailSchema> | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  const lock = useRef(false);
  const currentId = useRef(id);
  currentId.current = id;
  useEffect(() => {
    let active = true;
    setData(null);
    setError("");
    setMessage("");
    organizerRequest(`center-admin/tournaments/${id}/`)
      .then((raw) => {
        if (active) setData(detailSchema.parse(raw));
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? organizerErrorMessage(e) : "دریافت مسابقه انجام نشد.");
      });
    return () => {
      active = false;
    };
  }, [id, retry]);
  const act = async (work: () => Promise<unknown>) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setMessage("");
    const actionId = id;
    try {
      await work();
      const updated = detailSchema.parse(
        await organizerRequest(`center-admin/tournaments/${actionId}/`),
      );
      if (currentId.current === actionId) {
        setData(updated);
        setMessage("عملیات با موفقیت ثبت شد.");
      }
    } catch (e) {
      if (currentId.current === actionId)
        setError(e instanceof Error ? organizerErrorMessage(e) : "عملیات انجام نشد.");
    } finally {
      setBusy(false);
      lock.current = false;
    }
  };
  return (
    <div dir="rtl" className="space-y-5">
      {error && (
        <p role="alert" className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
          {error}
          <button className="mr-3 underline" disabled={busy} onClick={() => setRetry((n) => n + 1)}>
            تلاش مجدد
          </button>
        </p>
      )}
      {message && (
        <p role="status" className="rounded-xl border border-primary/30 p-4 text-sm">
          {message}
        </p>
      )}
      {data ? (
        <>
          <p className="text-xs text-muted-foreground">{data.centerName} / مدیریت مسابقه</p>
          <TournamentWorkspace
            key={id}
            event={data.tournament}
            paymentInstructions={data.paymentInstructions}
            canEdit={data.role === "owner" || data.role === "manager"}
            busy={busy}
            act={act}
          />
        </>
      ) : !error ? (
        <p role="status" className="p-8 text-sm text-muted-foreground">
          در حال دریافت مسابقه…
        </p>
      ) : (
        <Link to="/dashboard/center" className="text-sm text-primary">
          بازگشت به مرکز
        </Link>
      )}
    </div>
  );
}

