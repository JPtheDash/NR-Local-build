import { hasValidBypass } from "@/lib/paywall-bypass";

/**
 * Server-side gift / share paywall bypass. Validates the AES bypass key
 * against the article id using the same format as WordPress `?bypass_key=`
 * links. Intended to run early when evaluating paywall status (e.g. on page
 * load from the query string), not only via a follow-up API round-trip.
 */
export function resolveArticleGiftAccess({
  bypassKey,
  articleId,
  legacyPostId,
}: {
  bypassKey: string;
  articleId: string;
  legacyPostId?: string;
}): boolean {
  return hasValidBypass(bypassKey, { articleId, legacyPostId });
}
