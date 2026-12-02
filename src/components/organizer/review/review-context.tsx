import { organizerErrorMessage } from "@/lib/organizer-error-message";
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { z } from "zod";
import {
  organizerRequest,
  tournamentListSchema,
  type OrganizerTournament,
} from "@/lib/organizer-api";
import type { ReviewEvent } from "@/lib/organizer-review/data";

const membershipSchema = z.object({
  items: z.array(z.object({ id: z.string().uuid(), name: z.string(), role: z.string() })),
  paymentInstructions: z.string(),
});
type Membership = z.infer<typeof membershipSchema>["items"][number];
type ContextValue = {
  events: ReviewEvent[];
  rawEvents: OrganizerTournament[];
  createOpen: boolean;
  setCreateOpen: (v: boolean) => void;
  notice: string;
  notify: (s: string) => void;
  center: string;
  centerId: string;
  centers: Membership[];
  role: string;
  setCenter: (s: string) => void;
  scenario: string;
  refresh: () => Promise<void>;
  instructions: string;
  editingDraft: OrganizerTournament | null;
  setEditingDraft: (draft: OrganizerTournament | null) => void;
};
const Context = createContext<ContextValue | null>(null);
export function ReviewProvider({ children }: { children: ReactNode }) {
  const [editingDraft, setEditingDraft] = useState<OrganizerTournament | null>(null);
  const [centers, setCenters] = useState<Membership[]>([]);
  const [centerId, setCenterId] = useState("");
  const [rawEvents, setRawEvents] = useState<OrganizerTournament[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [notice, notify] = useState("");
  const [scenario, setScenario] = useState("loading");
  const [instructions, setInstructions] = useState("");
  useEffect(() => {
    let active = true;
    organizerRequest("me/centers/")
      .then((raw) => {
        if (!active) return;
        const data = membershipSchema.parse(raw);
        setCenters(data.items);
        setCenterId(data.items[0]?.id || "");
        setInstructions(data.paymentInstructions);
        if (!data.items.length) setScenario("revoked");
      })
      .catch((e) => {
        if (active) {
          notify(organizerErrorMessage(e));
          setScenario("error");
        }
      });
    return () => {
      active = false;
    };
  }, []);
  const refresh = useCallback(async () => {
    if (!centerId) return;
    const data = tournamentListSchema.parse(
      await organizerRequest(`center-admin/centers/${centerId}/tournaments/`),
    );
    setRawEvents(data.items);
    setScenario("populated");
  }, [centerId]);
  useEffect(() => {
    if (!centerId) return;
    let active = true;
    setScenario("loading");
    setRawEvents([]);
    organizerRequest(`center-admin/centers/${centerId}/tournaments/`)
      .then((raw) => {
        if (active) {
          setRawEvents(tournamentListSchema.parse(raw).items);
          setScenario("populated");
        }
      })
      .catch((e) => {
        if (active) {
          notify(organizerErrorMessage(e));
          setScenario("error");
        }
      });
    return () => {
      active = false;
    };
  }, [centerId]);
  const membership = centers.find((c) => c.id === centerId);
  const events: ReviewEvent[] = rawEvents.map((t) => ({
    id: t.id,
    title: t.title,
    game: t.gameName || t.gameId,
    platform: t.gamePlatform || "",
    capacity: t.capacity,
    registered: t.registeredCount,
    startsAt: t.startsAt,
    fee: t.entryFee,
    prize: t.prizes.reduce((sum, p) => sum + p.amount, 0),
    status: t.organizerArchived
      ? "archived"
      : !t.published
        ? "draft"
        : t.lifecycle === "in_progress"
          ? "live"
          : t.lifecycle === "completed"
            ? "completed"
            : t.lifecycle === "cancelled"
              ? "cancelled"
              : "open",
  }));
  return (
    <Context.Provider
      value={{
        events,
        rawEvents,
        createOpen,
        setCreateOpen,
        notice,
        notify,
        center: membership?.name || "",
        centerId,
        centers,
        role: membership?.role || "",
        instructions,
        editingDraft,
        setEditingDraft,
        setCenter: (id) => {
          setCenterId(id);
          setCreateOpen(false);
          setEditingDraft(null);
          notify("");
        },
        scenario,
        refresh,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useReview() {
  const value = useContext(Context);
  if (!value) throw Error("اطلاعات مرکز آماده نیست.");
  return value;
}
