import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { HonorsRoom, honorsSchema } from "./player-honors";

const playerId = "7693745d-f306-46d6-ab5a-71b0cd527595";

describe("Elite honors presentation", () => {
  it("renders earned and locked medals from verified data", () => {
    const data = honorsSchema.parse({
      playerId,
      counts: { gold: 1, silver: 0, bronze: 0 },
      total: 1,
      items: [{
        tournamentId: "62112244-948b-47cf-98b0-51b5feb6d206",
        title: "جام رقابتی FC 27 تورنومچ",
        game: "FC 27",
        place: 1,
        startsAt: "2026-12-02T15:28:00+00:00",
      }],
    });

    const html = renderToStaticMarkup(
      <HonorsRoom data={data} />
    );

    expect(html).toContain('data-earned="true"');
    expect(html).toContain('data-earned="false"');
    expect(html).toContain("جام رقابتی FC 27 تورنومچ");
    expect(html).toContain("مقام اول");
  });

  it("renders an honest empty state", () => {
    const data = honorsSchema.parse({
      playerId,
      counts: { gold: 0, silver: 0, bronze: 0 },
      total: 0,
      items: [],
    });

    const html = renderToStaticMarkup(
      <HonorsRoom data={data} />
    );

    expect(html).not.toContain('data-earned="true"');
    expect(html).toContain("هنوز مقامی کسب نشده است");
  });

  it("rejects inconsistent totals", () => {
    expect(honorsSchema.safeParse({
      playerId,
      counts: { gold: 1, silver: 0, bronze: 0 },
      total: 0,
      items: [],
    }).success).toBe(false);
  });
});
