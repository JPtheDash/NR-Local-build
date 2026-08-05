import type { AppleNewsStoredIdQueryResult } from "@/lib/apple-news/article-query";
import { getDraftId, getPublishedId } from "@sanity/client/csm";

import { APPLE_NEWS_STORED_ID_QUERY } from "@/lib/apple-news/article-query";
import type { AppleNewsClient } from "@/lib/apple-news/client";
import { AppleNewsApiError, isNotFoundArticle } from "@/lib/apple-news/errors";
import { guardAppleNewsClients } from "@/lib/apple-news/publish-article";
import type {
  SanityReadClient,
  SanityWriteClient,
} from "@/lib/apple-news/sanity-server-client";
import { getAppleNewsReadClient } from "@/lib/apple-news/sanity-server-client";

export type DeleteArticleResult =
  | { ok: true }
  | {
      ok: false;
      code:
        | "NOT_CONFIGURED"
        | "NOT_ON_APPLE_NEWS"
        | "WRITE_TOKEN_MISSING"
        | "DELETE_FAILED";
      message: string;
    };

export type DeleteArticleDeps = {
  appleNews?: AppleNewsClient;
  readClient?: SanityReadClient;
  writeClient?: SanityWriteClient;
  now?: () => Date;
  // Fallback when the Sanity document (and its stored state) is already gone.
  storedArticleId?: string;
};

const STATE_FIELD_PATHS = [
  "appleNews.articleId",
  "appleNews.revision",
  "appleNews.shareUrl",
  "appleNews.createdAt",
  "appleNews.modifiedAt",
  "appleNews.checksum",
];

const isGoneFromAppleNews = (error: unknown): boolean =>
  isNotFoundArticle(error) ||
  (error instanceof AppleNewsApiError && error.status === 404);

const nonEmpty = (value: string | null | undefined): string | undefined =>
  value === "" || value == null ? undefined : value;

async function fetchStoredArticleId(
  readClient: SanityReadClient,
  publishedId: string,
): Promise<string | undefined> {
  const stored = await readClient.fetch<AppleNewsStoredIdQueryResult>(
    APPLE_NEWS_STORED_ID_QUERY,
    { id: publishedId, draftId: getDraftId(publishedId) },
  );
  return nonEmpty(stored.published) ?? nonEmpty(stored.draft);
}

async function clearStateWithDeletedAt(
  writeClient: SanityWriteClient,
  publishedId: string,
  deletedAt: string,
): Promise<void> {
  const operations = {
    unset: STATE_FIELD_PATHS,
    set: { "appleNews.deletedAt": deletedAt },
  };
  await Promise.allSettled([
    writeClient.patch(publishedId, operations).commit(),
    writeClient.patch(getDraftId(publishedId), operations).commit(),
  ]);
}

export async function deleteAppleNewsArticle(
  documentId: string,
  deps: DeleteArticleDeps = {},
): Promise<DeleteArticleResult> {
  const guard = guardAppleNewsClients(deps);
  if (!guard.ok) {
    return guard;
  }
  const readClient = deps.readClient ?? getAppleNewsReadClient();
  const publishedId = getPublishedId(documentId);
  const articleId =
    (await fetchStoredArticleId(readClient, publishedId)) ??
    deps.storedArticleId;
  if (articleId === undefined) {
    return {
      ok: false,
      code: "NOT_ON_APPLE_NEWS",
      message: "This article has not been published to Apple News.",
    };
  }
  try {
    await guard.appleNews.deleteArticle(articleId);
  } catch (error) {
    if (!isGoneFromAppleNews(error)) {
      return {
        ok: false,
        code: "DELETE_FAILED",
        message: error instanceof Error ? error.message : String(error),
      };
    }
  }
  await clearStateWithDeletedAt(
    guard.writeClient,
    publishedId,
    (deps.now?.() ?? new Date()).toISOString(),
  );
  return { ok: true };
}
