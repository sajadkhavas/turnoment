import { z } from "zod";
import { organizerRequest } from "./organizer-api";

export type AuthenticatedRequest = (
  path: string,
  method?: string,
  body?: unknown,
) => Promise<unknown>;
const id = z.string().uuid();
const teamReceipt = z.object({ teamId: id, name: z.string().min(1) });
const inviteReceipt = z.object({
  inviteId: id,
  state: z.enum(["pending", "accepted", "declined"]),
});
export const pendingInvitesSchema = z.object({
  items: z.array(z.object({ inviteId: id, teamId: id, teamName: z.string() })),
});
export type PendingTeamInvite = z.infer<typeof pendingInvitesSchema>["items"][number];
export const checkInReceipt = z.discriminatedUnion("outcome", [
  z.object({ outcome: z.literal("completed"), checkedAt: z.string().datetime({ offset: true }) }),
  z.object({ outcome: z.literal("unavailable"), reason: z.enum(["not_registered", "not_open"]) }),
]);
export class PlayerCommands {
  constructor(private readonly request: AuthenticatedRequest = organizerRequest) {}
  async createTeam(name: string) {
    const command = z.object({ name: z.string().trim().min(1).max(120) }).parse({ name });
    return teamReceipt.parse(await this.request("teams/", "POST", command));
  }
  async invite(teamId: string, playerId: string) {
    id.parse(teamId);
    id.parse(playerId);
    const receipt = inviteReceipt.parse(
      await this.request(`teams/${teamId}/invites/`, "POST", { playerId }),
    );
    if (receipt.state !== "pending")
      throw new Error("دعوت به حالت مورد انتظار ثبت نشد؛ فهرست را تازه کن.");
    return receipt;
  }
  async invites() {
    return pendingInvitesSchema.parse(await this.request("me/team-invites/")).items;
  }
  async respond(inviteId: string, action: "accept" | "decline") {
    id.parse(inviteId);
    z.enum(["accept", "decline"]).parse(action);
    const receipt = inviteReceipt.parse(
      await this.request(`teams/invites/${inviteId}/${action}/`, "POST", {}),
    );
    if (
      receipt.inviteId !== inviteId ||
      receipt.state !== (action === "accept" ? "accepted" : "declined")
    ) {
      throw new Error("پاسخ دعوت با درخواست مطابقت ندارد؛ فهرست را تازه کن.");
    }
    return receipt;
  }
  async transferCaptain(teamId: string, playerId: string) {
    id.parse(teamId);
    id.parse(playerId);
    const receipt = z
      .object({ teamId: id, captainId: id })
      .parse(await this.request(`teams/${teamId}/captain/`, "POST", { playerId }));
    if (receipt.teamId !== teamId || receipt.captainId !== playerId)
      throw new Error("تغییر کاپیتان تأیید نشد.");
    return receipt;
  }
  async leave(teamId: string) {
    id.parse(teamId);
    const receipt = await this.request(`teams/${teamId}/leave/`, "POST", {});
    if (receipt !== null) throw new Error("خروج از تیم تأیید نشد.");
  }
  async checkIn(tournamentId: string) {
    id.parse(tournamentId);
    return checkInReceipt.parse(
      await this.request(`tournaments/${tournamentId}/check-in/`, "POST", {}),
    );
  }
}
export const playerCommands = new PlayerCommands();

