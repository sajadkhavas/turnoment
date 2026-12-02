import {
  playerRankingPageSchema,
  type PlayerRankingPageData,
} from "./player-ranking-contract";

export async function fetchHomeRanking(
  game?: string,
  season?: string,
): Promise<PlayerRankingPageData> {
  const base = import.meta.env.VITE_API_BASE_URL?.trim();

  if (!base) throw new Error("Ranking API unavailable");

  const url = new URL(
    "api/v1/rankings/",
    base.endsWith("/") ? base : `${base}/`,
  );

  url.searchParams.set("type", "tournament");

  if (game) url.searchParams.set("game", game);
  if (season) url.searchParams.set("season", season);

  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(3500),
  });

  if (!response.ok)
    throw new Error("Ranking API unavailable");

  return playerRankingPageSchema.parse(
    await response.json(),
  );
}

export async function loadHomeRanking(
  preferred: string[] = [],
): Promise<PlayerRankingPageData | null> {
  try {
    let first: PlayerRankingPageData;

    try {
      first = await fetchHomeRanking(preferred[0]);
    } catch {
      first = await fetchHomeRanking();
    }

    if (first.items.length) return first;

    const available = first.filters.games.map(
      (game) => game.slug,
    );

    const candidates = [
      ...new Set([...preferred, ...available]),
    ].filter(
      (slug) =>
        available.includes(slug) &&
        slug !== first.activeQuery.game,
    ).slice(0, 3);

    const alternatives = await Promise.allSettled(
      candidates.map((slug) =>
        fetchHomeRanking(
          slug,
          first.activeQuery.season,
        ),
      ),
    );

    for (const result of alternatives) {
      if (
        result.status === "fulfilled" &&
        result.value.items.length
      ) return result.value;
    }

    return first;
  } catch {
    return null;
  }
}

export async function withHomeRanking<T extends object>(
  input: T | Promise<T>,
) {
  const base = await input;
  const preferred: string[] = [];

  const candidates = [
    base,
    ...Object.values(base),
  ];

  for (const candidate of candidates) {
    if (!candidate || typeof candidate !== "object")
      continue;

    const finder = (
      candidate as {
        finder?: {
          games?: Array<{ slug?: string }>
        }
      }
    ).finder;

    if (!Array.isArray(finder?.games))
      continue;

    for (const game of finder.games) {
      if (typeof game.slug === "string")
        preferred.push(game.slug);
    }
  }

  return {
    ...base,
    homeRanking: await loadHomeRanking(preferred),
  };
}
