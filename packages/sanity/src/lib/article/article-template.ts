export const ARTICLE_TEMPLATES = [
  { title: "Fast", value: "fast" },
  { title: "Slow", value: "slow" },
] as const;

export type ArticleTemplate = (typeof ARTICLE_TEMPLATES)[number]["value"];

export const isArticleTemplate = (value: unknown): value is ArticleTemplate =>
  ARTICLE_TEMPLATES.some(({ value: v }) => v === value);

export const HERO_STYLES = [
  { title: "Slow", value: "slow" },
  { title: "Immersive", value: "immersive" },
] as const;

export type HeroStyle = (typeof HERO_STYLES)[number]["value"];

export const isHeroStyle = (value: unknown): value is HeroStyle =>
  HERO_STYLES.some(({ value: v }) => v === value);
