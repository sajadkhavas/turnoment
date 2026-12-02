export const TIERS = [
  {
    key: "bronze", name: "Bronze", fa: "برنز", min: 0,
    light: "#ffdbb0", metal: "#d08c58", dark: "#59331f",
  },
  {
    key: "silver", name: "Silver", fa: "نقره", min: 900,
    light: "#eff7ff", metal: "#aabed9", dark: "#43526b",
  },
  {
    key: "gold", name: "Gold", fa: "طلا", min: 1100,
    light: "#fff0b5", metal: "#edbd56", dark: "#78501c",
  },
  {
    key: "platinum", name: "Platinum", fa: "پلاتینیوم", min: 1300,
    light: "#d0fff4", metal: "#5fcdbd", dark: "#205b66",
  },
  {
    key: "diamond", name: "Diamond", fa: "الماس", min: 1500,
    light: "#e0f6ff", metal: "#66abf7", dark: "#253b92",
  },
  {
    key: "master", name: "Master", fa: "استاد", min: 1700,
    light: "#f1daff", metal: "#b58af6", dark: "#522c97",
  },
  {
    key: "grandmaster", name: "Grandmaster", fa: "استاد بزرگ", min: 1900,
    light: "#ffd5d5", metal: "#f16c86", dark: "#7f2048",
  },
  {
    key: "legend", name: "Legend", fa: "افسانه", min: 2200,
    light: "#fff4d2", metal: "#f5d378", dark: "#6e458c",
  },
] as const;

export type Tier = (typeof TIERS)[number];

export function competitiveTier(
  rating: number | null | undefined,
  played?: number,
) {
  if (
    rating == null ||
    !Number.isSafeInteger(rating) ||
    rating < 0 ||
    (played !== undefined && played < 1)
  ) {
    return null;
  }

  let index = 0;

  for (let i = 0; i < TIERS.length; i++) {
    if (rating >= TIERS[i].min) index = i;
  }

  const tier = TIERS[index];
  const next = TIERS[index + 1] ?? null;

  return {
    tier,
    index,
    rating,
    next,
    remaining: next ? next.min - rating : 0,
    percent: next
      ? Math.floor(
          100 * (rating - tier.min) /
          (next.min - tier.min),
        )
      : 100,
  };
}
