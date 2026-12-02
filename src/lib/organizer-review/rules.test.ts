import { describe, it, expect } from "vitest";
import {
  parseMoney,
  jalaliToISO,
  isoToJalaliInput,
  quickSchedule,
  validateSchedule,
  creditPolicy,
  creditExpiry,
  bracketCounts,
} from "./rules";
describe("Organizer business rules", () => {
  it("accepts 50000 without adding a leading zero in all digit scripts", () => {
    for (const n of ["50000", "۵۰۰۰۰", "٥٠٠٠٠"]) expect(parseMoney(n)).toBe(50000);
    expect(() => parseMoney("")).toThrow();
    expect(parseMoney("0")).toBe(0);
  });
  it("schedules the 10-minute preset with close at 5 and check-in at 6", () => {
    const now = Date.parse("2026-11-22T09:21:00Z");
    const s = quickSchedule(now, 10);
    expect(s.registrationClosesAt).toBe("2026-11-22T09:26:00.000Z");
    expect(s.checkInOpensAt).toBe("2026-11-22T09:27:00.000Z");
    expect(s.startsAt).toBe("2026-11-22T09:31:00.000Z");
    expect(validateSchedule(s, now + 5 * 60000)).toBe(false);
  });
  it("converts Jalali inputs using Tehran rather than device timezone", () => {
    expect(jalaliToISO("۱۴۰۵/۰۹/۰۱ ۱۲:۵۱")).toBe("2026-11-22T09:21:00.000Z");
    expect(isoToJalaliInput("2026-11-22T09:21:00Z")).toBe("1405/09/01 12:51");
  });
  it("rejects invalid Jalali leap days", () => {
    expect(() => jalaliToISO("1404/12/30 18:00")).toThrow();
    expect(jalaliToISO("1403/12/30 18:00")).toBe("2025-03-20T14:30:00.000Z");
  });
  it("documents five credits without automatic renewal", () => {
    expect(creditPolicy.allocation).toBe(5);
    expect(creditPolicy.automaticRenewal).toBe(false);
  });
  it("expires credits after a calendar month", () => {
    expect(creditExpiry("2026-11-22T09:21:00Z")).toBe("2026-12-22T09:21:00.000Z");
  });
  it("drafts consume none and publication consumes at most one", () => {
    expect(creditPolicy.draftConsumption).toBe(0);
    expect(creditPolicy.maxPublicationConsumption).toBe(1);
  });
  it("12 players require four byes, four opening matches and 11 played matches", () => {
    expect(bracketCounts(12)).toEqual({ byes: 4, openingMatches: 4, playedMatches: 11 });
    expect(bracketCounts(12, true).playedMatches).toBe(12);
  });
});
