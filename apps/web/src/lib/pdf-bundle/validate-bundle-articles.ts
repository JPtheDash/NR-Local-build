import { PDF_BUNDLE_ARTICLE_IDS_QUERY } from "@nr/sanity/queries";

import { getSyncClient } from "@/sanity/sync-client";

// The ids come from the client (pinned at CTA click), so they must be proven
// to be published articles before they are signed into the checkout session.
export async function validateBundleArticleIds(
  articleIds: string[],
): Promise<boolean> {
  const uniqueIds = new Set(articleIds);
  if (uniqueIds.size !== articleIds.length) {
    return false;
  }

  const publishedIds = await getSyncClient().fetch(
    PDF_BUNDLE_ARTICLE_IDS_QUERY,
    { ids: articleIds },
  );

  return publishedIds.length === articleIds.length;
}
