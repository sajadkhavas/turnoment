import { describe, expect, it } from "vitest";
import { seasonClock } from "./season-arena";

describe("Season countdown", () => {
  it("calculates progress and remaining time", () => {
    const clock = seasonClock(0, 100000, 50000);

    expect(clock.progress).toBe(50);
    expect(clock.seconds).toBe(50);
    expect(clock.ended).toBe(false);
  });

  it("never displays negative time after expiry", () => {
    const clock = seasonClock(0, 100000, 120000);

    expect(clock.progress).toBe(100);
    expect(clock.seconds).toBe(0);
    expect(clock.ended).toBe(true);
  });

  it("does not display negative progress before start", () => {
    expect(
      seasonClock(100000, 200000, 0).progress
    ).toBe(0);
  });
});
