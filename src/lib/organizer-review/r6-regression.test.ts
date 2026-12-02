import { describe, it, expect } from "vitest";
import { bracketSchema } from "../organizer-bracket-contract";
import { organizerErrorMessage } from "../organizer-error-message";
const entry = { id: "e47233d3-64d9-4cdf-8b86-f35da2b60e26", placement: false,
  sideA: { registrationId: "58a7f13f-3396-442e-a6ab-c40867bcda94", name: "Player A" },
  sideB: { registrationId: "cde7731c-6d8f-462a-b444-a109783eba3d", name: "Player B" },
  state: "scheduled", scoreA: null, scoreB: null, winnerRegistrationId: null,
  matchId: "d01d010b-5215-43d3-89d5-e7ee3f779c57", matchState: "ready", revision: "2", minScore: 0 };
const payload = (maxScore: unknown) => ({ rounds: [{ number: 1, title: "Round 1", matches: [{ ...entry, maxScore }] }], standings: { complete: false, places: [] } });
describe("R6 organizer regressions", () => {
  it("preserves no score cap, numeric cap and absent legacy cap", () => {
    for (const value of [null, 30, undefined]) expect(bracketSchema.parse(payload(value)).rounds[0].matches[0].maxScore).toBe(value);
    expect(bracketSchema.safeParse(payload("30")).success).toBe(false);
    expect(bracketSchema.safeParse(payload(1.5)).success).toBe(false);
  });
  it("keeps valid empty brackets distinct from broken payloads", () => {
    expect(bracketSchema.safeParse({ rounds: [], standings: { complete: false, places: [] } }).success).toBe(true);
    expect(bracketSchema.safeParse({ rounds: null }).success).toBe(false);
  });
  it("never displays raw schema or JSON errors and preserves safe business messages", () => {
    const result = bracketSchema.safeParse(payload("bad"));
    if (result.success) throw Error("Expected invalid input");
    expect(organizerErrorMessage(result.error)).not.toContain("maxScore");
    expect(organizerErrorMessage(new Error('[{"code":"invalid_type"}]'))).not.toContain("invalid_type");
    expect(organizerErrorMessage(new Error("زمان شروع مسابقه هنوز نرسیده است."))).toBe("زمان شروع مسابقه هنوز نرسیده است.");
  });
});
