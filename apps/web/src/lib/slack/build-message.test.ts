import { describe, expect, it } from "vitest";

import { buildArticleStatusMessage } from "@/lib/slack/build-message";
import type { ArticleStatusEvent } from "@/lib/slack/types";

const baseEvent: ArticleStatusEvent = {
  articleId: "abc123",
  title: "Why the West Won",
  slug: "why-the-west-won",
  articleType: "article",
  sectionId: "section-news",
  sectionTitle: "News",
  previousStatus: "draft",
  previousStatusLabel: "Draft",
  newStatus: "review",
  newStatusLabel: "In Review",
  scheduledPublishAt: null,
  editorName: "Jane Smith",
};

const links = {
  studioUrl: "https://studio.example.com/structure/article;abc123",
  liveUrl: null as string | null,
};

describe("buildArticleStatusMessage", () => {
  it("puts the title and new stage label in the fallback text", () => {
    const { text } = buildArticleStatusMessage(baseEvent, links);

    expect(text).toContain("Why the West Won");
    expect(text).toContain("In Review");
  });

  it("renders the from → to transition when a previous label exists", () => {
    const { blocks } = buildArticleStatusMessage(baseEvent, links);

    expect(JSON.stringify(blocks)).toContain("Draft → In Review");
  });

  it("includes the editor line when an editor name is present", () => {
    const { blocks } = buildArticleStatusMessage(baseEvent, links);

    expect(JSON.stringify(blocks)).toContain("Jane Smith");
  });

  it("omits the editor line when no editor name is available", () => {
    const { blocks } = buildArticleStatusMessage(
      { ...baseEvent, editorName: null },
      links,
    );

    expect(JSON.stringify(blocks)).not.toContain("Moved by");
  });

  it("includes the live URL when the article is published", () => {
    const { blocks } = buildArticleStatusMessage(
      {
        ...baseEvent,
        newStatus: "published",
        newStatusLabel: "Published",
      },
      {
        studioUrl: links.studioUrl,
        liveUrl: "https://www.example.com/why-the-west-won",
      },
    );

    expect(JSON.stringify(blocks)).toContain(
      "https://www.example.com/why-the-west-won",
    );
  });

  it("always includes the Studio link", () => {
    const { blocks } = buildArticleStatusMessage(baseEvent, links);

    expect(JSON.stringify(blocks)).toContain(links.studioUrl);
  });

  it("includes the scheduled date when present", () => {
    const { blocks } = buildArticleStatusMessage(
      { ...baseEvent, scheduledPublishAt: "2026-07-02T13:00:00.000Z" },
      links,
    );

    expect(JSON.stringify(blocks)).toContain("Scheduled");
  });

  it("omits the context block entirely when no context fields are present", () => {
    const { blocks } = buildArticleStatusMessage(
      {
        ...baseEvent,
        previousStatus: null,
        previousStatusLabel: null,
        sectionTitle: null,
        articleType: null,
        scheduledPublishAt: null,
        editorName: null,
      },
      links,
    );

    const contextBlocks = (blocks as { type: string }[]).filter(
      (block) => block.type === "context",
    );
    expect(contextBlocks).toHaveLength(0);
  });
});
