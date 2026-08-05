import { isArticleType } from "@nr/sanity/lib/article/article-type";
import type { ArticleType } from "@nr/sanity/lib/article/article-type";
import { stripDraftsPrefix } from "@sanity-labs/workflow-kit/engine";

import type { ArticleStatusWebhookPayload } from "@/lib/slack/webhook-payload";

export type NormalizedArticleStatus = {
  articleId: string;
  title: string;
  slug: string | null;
  articleType: ArticleType | null;
  sectionId: string | null;
  sectionTitle: string | null;
  sectionSlug: string | null;
  podcastSeriesSlug: string | null;
  previousStatus: string | null;
  previousStatusLabel: string | null;
  newStatus: string;
  newStatusLabel: string;
  scheduledPublishAt: string | null;
  editorUserId: string | null;
};

const titleize = (slug: string): string =>
  slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const labelForSlug = (
  statuses: ArticleStatusWebhookPayload["statuses"],
  slug: string,
): string => {
  const entry = (statuses ?? [])
    .toReversed()
    .find((status) => status.statusSlug === slug);
  return entry?.statusLabel ?? titleize(slug);
};

const latestEntry = (statuses: ArticleStatusWebhookPayload["statuses"]) =>
  statuses && statuses.length > 0 ? statuses.at(-1) : undefined;

const resolveArticleType = (
  articleType: ArticleStatusWebhookPayload["articleType"],
): ArticleType | null => (isArticleType(articleType) ? articleType : null);

const resolvePreviousStatusLabel = (
  statuses: ArticleStatusWebhookPayload["statuses"],
  previousStatus: string | null,
): string | null =>
  previousStatus ? labelForSlug(statuses, previousStatus) : null;

export const normalizeArticleStatusEvent = (
  payload: ArticleStatusWebhookPayload,
): NormalizedArticleStatus | null => {
  const newStatus = payload.newStatus ?? null;
  if (!newStatus) {
    return null;
  }
  const previousStatus = payload.previousStatus ?? null;
  if (previousStatus === newStatus) {
    return null;
  }

  return {
    articleId: stripDraftsPrefix(payload.documentId),
    title: payload.title ?? "Untitled article",
    slug: payload.slug ?? null,
    articleType: resolveArticleType(payload.articleType),
    sectionId: payload.sectionId ?? null,
    sectionTitle: payload.sectionTitle ?? null,
    sectionSlug: payload.sectionSlug ?? null,
    podcastSeriesSlug: payload.podcastSeriesSlug ?? null,
    previousStatus,
    previousStatusLabel: resolvePreviousStatusLabel(
      payload.statuses,
      previousStatus,
    ),
    newStatus,
    newStatusLabel: labelForSlug(payload.statuses, newStatus),
    scheduledPublishAt: payload.scheduledPublishAt ?? null,
    editorUserId: latestEntry(payload.statuses)?.completedBy?.userId ?? null,
  };
};
