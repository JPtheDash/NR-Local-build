import type { PDF_BUNDLE_ARTICLES_QUERY_RESULT } from "@nr/sanity/types";
import { PDF_BUNDLE_ARTICLES_QUERY } from "@nr/sanity/queries";

import { getSyncClient } from "@/sanity/sync-client";

export type PdfBundleArticleDoc = PDF_BUNDLE_ARTICLES_QUERY_RESULT[number];

export type PdfBundleBodyBlock = NonNullable<
  PdfBundleArticleDoc["bodyCopy"]
>[number];

/**
 * The pinned articles of a purchased bundle, in the order they were pinned.
 * Articles unpublished since purchase are dropped rather than failing the
 * whole download.
 */
export async function fetchBundleArticles(
  articleIds: string[],
): Promise<PdfBundleArticleDoc[]> {
  const documents = await getSyncClient().fetch(PDF_BUNDLE_ARTICLES_QUERY, {
    ids: articleIds,
  });

  const byId = new Map(documents.map((document) => [document._id, document]));
  return articleIds.flatMap((id) => {
    const document = byId.get(id);
    return document == null ? [] : [document];
  });
}
