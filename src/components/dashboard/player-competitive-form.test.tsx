import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  competitiveFormSchema,
  CompetitiveFormBody,
} from "./player-competitive-form";

const empty = {
  played: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  currentWinStreak: 0,
  bestWinStreak: 0,
  winRate: null,
  recent: [],
};

const playerId = "7693745d-f306-46d6-ab5a-71b0cd527595";

describe("competitive form", () => {
  it("renders a truthful empty state", () => {
    const data = competitiveFormSchema.parse({
      playerId,
      all: empty,
      tournament: empty,
      challenge: empty,
    });

    const html = renderToStaticMarkup(
      <CompetitiveFormBody data={data.all} />
    );

    expect(html).toContain("هنوز مسابقه رسمی ثبت نشده است");
    expect(html).not.toContain("data-form-outcome=");
  });

  it("rejects impossible win streak records", () => {
    expect(
      competitiveFormSchema.safeParse({
        playerId,
        all: { ...empty, currentWinStreak: 3 },
        tournament: empty,
        challenge: empty,
      }).success
    ).toBe(false);
  });
});
