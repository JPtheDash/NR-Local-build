export const AD_VARIANTS = [
  { title: "Billboard", value: "billboard" },
  { title: "Leaderboard", value: "leaderboard" },
  { title: "Mobile Leaderboard", value: "mobileLeaderboard" },
  { title: "Portrait Medium", value: "portrait" },
  { title: "Rectangle", value: "mediumRectangle" },
] as const;

export type AdVariant = (typeof AD_VARIANTS)[number]["value"];
