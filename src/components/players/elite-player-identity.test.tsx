import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { EloHistoryArt, eliteSchema } from "./elite-player-identity";

describe("elite public player", () => {
  it("renders a real Elo history", () => {
    const html = renderToStaticMarkup(
      <EloHistoryArt points={[1000, 1016]}/>,
    );

    expect(html).toContain("<svg");
    expect(html).toContain("+16");
  });

  it("rejects incomplete or unverified records", () => {
    expect(eliteSchema.safeParse({}).success).toBe(false);
  });
});
