import type { AppleNewsAutosyncQueryResult } from "@/lib/apple-news/article-query";
import { getDraftId, getPublishedId } from "@sanity/client/csm";

import { APPLE_NEWS_AUTOSYNC_QUERY } from "@/lib/apple-news/article-query";
import { isAppleNewsConfigured } from "@/lib/apple-news/config";
import type { DeleteArticleResult } from "@/lib/apple-news/delete-article";
import { deleteAppleNewsArticle } from "@/lib/apple-news/delete-article";
import type { PublishArticleResult } from "@/lib/apple-news/publish-article";
import { publishArticleToAppleNews } from "@/lib/apple-news/publish-article";
import type { SanityReadClient } from "@/lib/apple-news/sanity-server-client";
import { getAppleNewsReadClient } from "@/lib/apple-news/sanity-server-client";

export type AutosyncTransition = "publish" | "unpublish" | "delete";

export type AutosyncResult =
  | { skipped: string }
  | { published: true }
  | { deleted: true }
  | { failed: string };

export type AutosyncDeps = {
  configured?: boolean;
  readClient?: SanityReadClient;
  publish?: (documentId: string) => Promise<PublishArticleResult>;
  remove?: (documentId: string) => Promise<DeleteArticleResult>;
};

const nonEmpty = (value: string | null | undefined): string | undefined =>
  value === "" || value == null ? undefined : value;

const hasSkipTopic = (
  topicIds: (string | null)[],
  skipTopicIds: (string | null)[],
): boolean => {
  const skip = new Set(skipTopicIds.filter((id) => id != null));
  return topicIds.some((id) => id != null && skip.has(id));
};

// An empty or unset include list means no restriction.
const includedWhenSet = (
  includeList: (string | null)[] | null | undefined,
  value: string | null | undefined,
): boolean => {
  const included = (includeList ?? []).filter((entry) => entry != null);
  return included.length === 0 || (value != null && included.includes(value));
};

const runPublish = async (
  documentId: string,
  publish: (documentId: string) => Promise<PublishArticleResult>,
): Promise<AutosyncResult> => {
  const result = await publish(documentId);
  return result.ok ? { published: true } : { failed: result.message };
};

const runDelete = async (
  documentId: string,
  remove: (documentId: string) => Promise<DeleteArticleResult>,
): Promise<AutosyncResult> => {
  const result = await remove(documentId);
  return result.ok ? { deleted: true } : { failed: result.message };
};

const firstPublishSkipReason = (
  settings: AppleNewsAutosyncQueryResult["settings"],
  published: NonNullable<AppleNewsAutosyncQueryResult["published"]>,
): string | undefined => {
  if (settings?.autoPublish === false) {
    return "auto_publish_disabled";
  }
  if (
    !includedWhenSet(settings?.autoPublishArticleTypes, published.articleType)
  ) {
    return "article_type_not_included";
  }
  if (!includedWhenSet(settings?.autoPublishSectionIds, published.sectionId)) {
    return "section_not_included";
  }
  if (
    hasSkipTopic(
      published.topicIds ?? [],
      settings?.skipAutoPublishTopicIds ?? [],
    )
  ) {
    return "skip_topic";
  }
  if (nonEmpty(published.deletedAt) !== undefined) {
    return "previously_deleted";
  }
  return undefined;
};

const handlePublishTransition = (
  documentId: string,
  snapshot: AppleNewsAutosyncQueryResult,
  publish: (documentId: string) => Promise<PublishArticleResult>,
): Promise<AutosyncResult> | AutosyncResult => {
  const { settings, published, draft } = snapshot;
  if (published == null) {
    return { skipped: "not_published" };
  }
  const articleId = nonEmpty(published.articleId) ?? nonEmpty(draft?.articleId);
  if (articleId !== undefined) {
    if (settings?.autoUpdate === false) {
      return { skipped: "auto_update_disabled" };
    }
    return runPublish(documentId, publish);
  }
  const skipReason = firstPublishSkipReason(settings, published);
  if (skipReason !== undefined) {
    return { skipped: skipReason };
  }
  return runPublish(documentId, publish);
};

const handleDeleteTransition = (
  documentId: string,
  transition: "unpublish" | "delete",
  snapshot: AppleNewsAutosyncQueryResult,
  storedArticleId: string | undefined,
  remove: (documentId: string) => Promise<DeleteArticleResult>,
): Promise<AutosyncResult> | AutosyncResult => {
  const articleId =
    nonEmpty(snapshot.published?.articleId) ??
    nonEmpty(snapshot.draft?.articleId) ??
    storedArticleId;
  if (articleId === undefined) {
    return { skipped: "not_on_apple_news" };
  }
  // delta::operation() reports an unpublish as "delete"; a surviving draft tells them apart.
  const effective =
    transition === "delete" && snapshot.draft != null
      ? "unpublish"
      : transition;
  const autoDelete =
    effective === "unpublish"
      ? snapshot.settings?.autoDeleteOnUnpublish
      : snapshot.settings?.autoDeleteOnDelete;
  if (autoDelete === false) {
    return {
      skipped:
        effective === "unpublish"
          ? "auto_delete_on_unpublish_disabled"
          : "auto_delete_on_delete_disabled",
    };
  }
  return runDelete(documentId, remove);
};

export async function runAppleNewsAutosync(
  {
    documentId,
    transition,
    storedArticleId,
  }: {
    documentId: string;
    transition: AutosyncTransition;
    storedArticleId?: string;
  },
  deps: AutosyncDeps = {},
): Promise<AutosyncResult> {
  const configured = deps.configured ?? isAppleNewsConfigured();
  if (!configured) {
    return { skipped: "not_configured" };
  }
  const readClient = deps.readClient ?? getAppleNewsReadClient();
  const publishedId = getPublishedId(documentId);
  const snapshot = await readClient.fetch<AppleNewsAutosyncQueryResult>(
    APPLE_NEWS_AUTOSYNC_QUERY,
    { id: publishedId, draftId: getDraftId(publishedId) },
  );
  if (snapshot.settings == null) {
    return { skipped: "settings_missing" };
  }
  if (transition === "publish") {
    return handlePublishTransition(
      publishedId,
      snapshot,
      deps.publish ?? publishArticleToAppleNews,
    );
  }
  return handleDeleteTransition(
    publishedId,
    transition,
    snapshot,
    storedArticleId,
    deps.remove ??
      ((id: string) => deleteAppleNewsArticle(id, { storedArticleId })),
  );
}
