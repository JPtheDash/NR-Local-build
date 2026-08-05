import { stripDraftsPrefix } from "@sanity-labs/workflow-kit/engine";

import type { ArticleStatusWebhookPayload } from "@/lib/slack/webhook-payload";

export type NormalizedAssignment = {
  articleId: string;
  title: string;
  slug: string | null;
  assignedUserId: string;
  assignedByUserId: string | null;
};

/**
 * Returns the actionable assignment, or null when there is nothing to notify:
 * no assignee, the assignee didn't actually change (the shared webhook also
 * fires on status-only edits), or a self-assignment (the editor assigned the
 * article to themselves).
 */
export const normalizeAssignmentEvent = (
  payload: ArticleStatusWebhookPayload,
): NormalizedAssignment | null => {
  const assignedUserId = payload.assignedUserId ?? null;
  if (!assignedUserId) {
    return null;
  }
  if (assignedUserId === (payload.previousAssignedUserId ?? null)) {
    return null;
  }
  const assignedByUserId = payload.assignedByUserId ?? null;
  if (assignedByUserId === assignedUserId) {
    return null;
  }

  return {
    articleId: stripDraftsPrefix(payload.documentId),
    title: payload.title ?? "Untitled article",
    slug: payload.slug ?? null,
    assignedUserId,
    assignedByUserId,
  };
};
