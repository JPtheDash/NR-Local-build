import { describe, expect, it } from "vitest";

import { normalizeArticleStatusEvent } from "@/lib/slack/normalize-event";
import type { ArticleStatusWebhookPayload } from "@/lib/slack/webhook-payload";

const payload = (
  overrides: Partial<ArticleStatusWebhookPayload> = {},
): ArticleStatusWebhookPayload => ({
  documentId: "drafts.abc123",
  title: "Why the West Won",
  slug: "why-the-west-won",
  articleType: "article",
  sectionId: "section-news",
  sectionTitle: "News",
  previousStatus: "draft",
  newStatus: "review",
  scheduledPublishAt: null,
  statuses: [
    { statusSlug: "draft", statusLabel: "Draft" },
    {
      statusSlug: "review",
      statusLabel: "In Review",
      completedBy: { userId: "user-1" },
    },
  ],
  ...overrides,
});

describe("normalizeArticleStatusEvent", () => {
  it("strips the drafts. prefix from the document id", () => {
    const event = normalizeArticleStatusEvent(payload());

    expect(event?.articleId).toBe("abc123");
  });

  it("derives the new stage label from the latest audit entry", () => {
    const event = normalizeArticleStatusEvent(payload());

    expect(event?.newStatusLabel).toBe("In Review");
  });

  it("derives the previous stage label from the matching audit entry", () => {
    const event = normalizeArticleStatusEvent(payload());

    expect(event?.previousStatusLabel).toBe("Draft");
  });

  it("extracts the actor user id from the latest audit entry", () => {
    const event = normalizeArticleStatusEvent(payload());

    expect(event?.editorUserId).toBe("user-1");
  });

  it("titleizes the slug when no audit label is available", () => {
    const event = normalizeArticleStatusEvent(
      payload({ newStatus: "final-production", statuses: [] }),
    );

    expect(event?.newStatusLabel).toBe("Final Production");
  });

  it("returns null when there is no new status", () => {
    const event = normalizeArticleStatusEvent(
      payload({ newStatus: null, statuses: [] }),
    );

    expect(event).toBeNull();
  });

  it("returns null when the status did not actually change", () => {
    const event = normalizeArticleStatusEvent(
      payload({ previousStatus: "review", newStatus: "review" }),
    );

    expect(event).toBeNull();
  });

  it("has a null previous label on first transition", () => {
    const event = normalizeArticleStatusEvent(
      payload({
        previousStatus: null,
        newStatus: "draft",
        statuses: [{ statusSlug: "draft", statusLabel: "Draft" }],
      }),
    );

    expect(event?.previousStatusLabel).toBeNull();
  });
});
