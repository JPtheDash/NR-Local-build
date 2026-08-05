import type { ArticleType } from "./article-type";

export type ArticleDocument = Readonly<{
  articleType?: ArticleType;
}>;

const readArticleType = (document: unknown): ArticleType | undefined =>
  (document as ArticleDocument | undefined)?.articleType;

export const isVideoArticle = (document: unknown): boolean =>
  readArticleType(document) === "video";

export const isPodcastArticle = (document: unknown): boolean =>
  readArticleType(document) === "podcast";

export const isMediaArticle = (document: unknown): boolean => {
  const articleType = readArticleType(document);
  return articleType === "video" || articleType === "podcast";
};

export const isStandardArticle = (document: unknown): boolean =>
  readArticleType(document) === "article" ||
  readArticleType(document) === undefined;
