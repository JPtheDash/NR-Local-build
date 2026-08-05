export const ARTICLE_GIFT_BYPASS_QUERY_PARAM = "bypass_key";
export const ARTICLE_GIFT_TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60;

// Rejects anything but a same-origin relative path so a gifted link can never
// point off-site — a leading "//" or "/\" is browser shorthand for an
// absolute URL to a different host even though it starts with a slash.
const isSafeArticlePath = (path: string) =>
  path.startsWith("/") && !/^\/[/\\]/.test(path);

export function buildGiftArticleUrl(
  siteUrl: string,
  articlePath: string,
  bypassKey: string,
): string | null {
  if (!isSafeArticlePath(articlePath)) {
    return null;
  }

  const url = new URL(articlePath, siteUrl);
  url.searchParams.set(ARTICLE_GIFT_BYPASS_QUERY_PARAM, bypassKey);
  return url.href;
}
