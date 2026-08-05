import type { ArticlePathInput } from "@nr/sanity/lib/urls/build-article-path";
import { buildArticlePath } from "@nr/sanity/lib/urls/build-article-path";

export const buildArticleUrl = (
  siteUrl: string,
  article: ArticlePathInput,
): string | null => {
  const path = buildArticlePath(article);
  return path == null ? null : `${siteUrl.replace(/\/$/, "")}${path}`;
};
