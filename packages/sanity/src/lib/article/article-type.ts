export const ARTICLE_TYPES = [
  { title: "Article", value: "article" },
  { title: "Video", value: "video" },
  { title: "Podcast", value: "podcast" },
] as const;

export type ArticleType = (typeof ARTICLE_TYPES)[number]["value"];

export const isArticleType = (value: unknown): value is ArticleType =>
  ARTICLE_TYPES.some((type) => type.value === value);
