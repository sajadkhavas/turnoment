import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import {
  competitiveTier,
  TIERS,
} from "@/lib/competitive-tier";

import {
  RankEmblem,
  RatingWithTier,
  CompetitiveRankPanel,
} from "./rank-emblem";

describe("competitive skill tiers", () => {
  it("uses the correct Elo boundaries", () => {

    for (let i = 0; i < TIERS.length; i++) {

      expect(
        competitiveTier(TIERS[i].min)?.tier.key,
      ).toBe(TIERS[i].key);

      if (i > 0) {

        expect(
          competitiveTier(TIERS[i].min - 1)?.tier.key,
        ).toBe(TIERS[i - 1].key);

      }
    }
  });

  it("preserves the current official Elo values", () => {

    expect(
      competitiveTier(1016)?.tier.key,
    ).toBe("silver");

    expect(
      competitiveTier(984)?.tier.key,
    ).toBe("silver");

    expect(
      competitiveTier(1016)?.remaining,
    ).toBe(84);

    expect(
      competitiveTier(984)?.remaining,
    ).toBe(116);
  });

  it("does not grant ranks for missing or unplayed scores", () => {

    expect(competitiveTier(null)).toBeNull();
    expect(competitiveTier(-1)).toBeNull();
    expect(competitiveTier(1000, 0)).toBeNull();

  });

  it("renders all eight graphical emblems", () => {

    for (const tier of TIERS) {

      const html = renderToStaticMarkup(
        <RankEmblem tier={tier} />
      );

      expect(html).toContain("<svg");
      expect(html).toContain(tier.light);
    }
  });

  it("keeps Elo visible beside the emblem", () => {

    const html = renderToStaticMarkup(
      <RatingWithTier rating={1016} played={1}>
        1016
      </RatingWithTier>
    );

    expect(html).toContain("1016");

    expect(html).toContain(
      'data-competitive-tier="silver"'
    );

  });

  it("separates tournament and challenge skill", () => {

    const html = renderToStaticMarkup(
      <CompetitiveRankPanel
        tournamentRating={1016}
        challengeRating={null}
      />
    );

    expect(html).toContain("بدون درجه");

    expect(html).toContain(
      'data-competitive-tier="silver"'
    );

  });
});
