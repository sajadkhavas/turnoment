import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import {
  ArenaHero,
  ArenaScore,
  ArenaCapacity,
  ArenaHeadToHead,
} from "./elite-arena-r103";

describe("R103 graphics", () => {
  it("uses actual supplied results", () => {
    const html = renderToStaticMarkup(
      <ArenaScore
        player="Player A"
        opponent="Player B"
        playerScore={3}
        opponentScore={0}
      />
    );

    expect(html).toContain("Player A");
    expect(html).toContain("Player B");
    expect(html).toContain("۳");
  });

  it("does not invent missing scores", () => {
    const html = renderToStaticMarkup(
      <ArenaScore
        player="Player A"
        opponent="Player B"
        playerScore={null}
        opponentScore={null}
      />
    );

    expect(html).toContain("—");
    expect(html).not.toContain('>۰<');
  });

  it("uses actual capacity", () => {
    const html = renderToStaticMarkup(
      <ArenaCapacity registered={1} limit={2}/>
    );

    expect(html).toContain('aria-valuenow="50"');
  });

  it("renders real win proportions", () => {
    const html = renderToStaticMarkup(
      <ArenaHeadToHead wins={1} losses={0} draws={0}/>
    );

    expect(html).toContain("width:100%");
  });

  it("renders arena artwork", () => {
    const html = renderToStaticMarkup(
      <ArenaHero kind="directory">
        <h1>Teams</h1>
      </ArenaHero>
    );

    expect(html).toContain('data-tm103-arena="directory"');
    expect(html).toContain("<svg");
  });
});
