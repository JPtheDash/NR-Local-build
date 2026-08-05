import { describe, expect, it, vi } from "vitest";

import type { AppleNewsAutosyncQueryResult } from "@/lib/apple-news/article-query";
import { runAppleNewsAutosync } from "@/lib/apple-news/autosync";
import type { SanityReadClient } from "@/lib/apple-news/sanity-server-client";

const snapshotClient = (
  snapshot: AppleNewsAutosyncQueryResult,
): SanityReadClient => ({
  fetch: <T>() => Promise.resolve(snapshot as T),
});

const defaultSettings = {
  autoPublish: true,
  autoUpdate: true,
  autoDeleteOnUnpublish: true,
  autoDeleteOnDelete: true,
  skipAutoPublishTopicIds: [],
};

describe("runAppleNewsAutosync", () => {
  it("skips everything when Apple News is not configured", async () => {
    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "publish" },
      { configured: false },
    );

    expect(result).toEqual({ skipped: "not_configured" });
  });

  it("skips when the settings document does not exist", async () => {
    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "publish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: null,
          published: { articleId: null, topicIds: [] },
          draft: null,
        }),
      },
    );

    expect(result).toEqual({ skipped: "settings_missing" });
  });

  it("publishes a new article when auto publish is on", async () => {
    const publish = vi.fn().mockResolvedValue({ ok: true, state: {} });

    const result = await runAppleNewsAutosync(
      { documentId: "drafts.article-1", transition: "publish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: defaultSettings,
          published: { articleId: null, deletedAt: null, topicIds: ["t-1"] },
          draft: null,
        }),
        publish,
      },
    );

    expect(result).toEqual({ published: true });
    expect(publish).toHaveBeenCalledWith("article-1");
  });

  it("skips first publish when auto publish is off", async () => {
    const publish = vi.fn();

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "publish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: { ...defaultSettings, autoPublish: false },
          published: { articleId: null, topicIds: [] },
          draft: null,
        }),
        publish,
      },
    );

    expect(result).toEqual({ skipped: "auto_publish_disabled" });
    expect(publish).not.toHaveBeenCalled();
  });

  it("skips first publish when a topic is on the skip list", async () => {
    const publish = vi.fn();

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "publish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: {
            ...defaultSettings,
            skipAutoPublishTopicIds: ["skip-topic"],
          },
          published: { articleId: null, topicIds: ["skip-topic", "t-2"] },
          draft: null,
        }),
        publish,
      },
    );

    expect(result).toEqual({ skipped: "skip_topic" });
    expect(publish).not.toHaveBeenCalled();
  });

  it("skips first publish when the article type is not in the include list", async () => {
    const publish = vi.fn();

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "publish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: {
            ...defaultSettings,
            autoPublishArticleTypes: ["article"],
          },
          published: { articleId: null, topicIds: [], articleType: "podcast" },
          draft: null,
        }),
        publish,
      },
    );

    expect(result).toEqual({ skipped: "article_type_not_included" });
    expect(publish).not.toHaveBeenCalled();
  });

  it("publishes when the article type is in the include list", async () => {
    const publish = vi.fn().mockResolvedValue({ ok: true, state: {} });

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "publish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: {
            ...defaultSettings,
            autoPublishArticleTypes: ["article"],
          },
          published: { articleId: null, topicIds: [], articleType: "article" },
          draft: null,
        }),
        publish,
      },
    );

    expect(result).toEqual({ published: true });
  });

  it("skips first publish when the section is not in the include list", async () => {
    const publish = vi.fn();

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "publish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: {
            ...defaultSettings,
            autoPublishSectionIds: ["section-news"],
          },
          published: {
            articleId: null,
            topicIds: [],
            sectionId: "section-opinion",
          },
          draft: null,
        }),
        publish,
      },
    );

    expect(result).toEqual({ skipped: "section_not_included" });
    expect(publish).not.toHaveBeenCalled();
  });

  it("skips first publish when the include list is set and the article has no section", async () => {
    const publish = vi.fn();

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "publish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: {
            ...defaultSettings,
            autoPublishSectionIds: ["section-news"],
          },
          published: { articleId: null, topicIds: [], sectionId: null },
          draft: null,
        }),
        publish,
      },
    );

    expect(result).toEqual({ skipped: "section_not_included" });
    expect(publish).not.toHaveBeenCalled();
  });

  it("publishes when the section is in the include list", async () => {
    const publish = vi.fn().mockResolvedValue({ ok: true, state: {} });

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "publish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: {
            ...defaultSettings,
            autoPublishSectionIds: ["section-news"],
          },
          published: {
            articleId: null,
            topicIds: [],
            sectionId: "section-news",
          },
          draft: null,
        }),
        publish,
      },
    );

    expect(result).toEqual({ published: true });
  });

  it("still updates an already-published article outside the include lists", async () => {
    const publish = vi.fn().mockResolvedValue({ ok: true, state: {} });

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "publish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: {
            ...defaultSettings,
            autoPublishSectionIds: ["section-news"],
            autoPublishArticleTypes: ["article"],
          },
          published: {
            articleId: "apple-1",
            topicIds: [],
            sectionId: "section-opinion",
            articleType: "video",
          },
          draft: null,
        }),
        publish,
      },
    );

    expect(result).toEqual({ published: true });
    expect(publish).toHaveBeenCalledWith("article-1");
  });

  it("skips first publish when the article was deleted from Apple News", async () => {
    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "publish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: defaultSettings,
          published: {
            articleId: null,
            deletedAt: "2026-06-01T00:00:00Z",
            topicIds: [],
          },
          draft: null,
        }),
        publish: vi.fn(),
      },
    );

    expect(result).toEqual({ skipped: "previously_deleted" });
  });

  it("updates an already-published article when auto update is on", async () => {
    const publish = vi.fn().mockResolvedValue({ ok: true, state: {} });

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "publish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: defaultSettings,
          published: { articleId: "apple-1", topicIds: [] },
          draft: null,
        }),
        publish,
      },
    );

    expect(result).toEqual({ published: true });
    expect(publish).toHaveBeenCalledWith("article-1");
  });

  it("skips updates when auto update is off", async () => {
    const publish = vi.fn();

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "publish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: { ...defaultSettings, autoUpdate: false },
          published: { articleId: "apple-1", topicIds: [] },
          draft: null,
        }),
        publish,
      },
    );

    expect(result).toEqual({ skipped: "auto_update_disabled" });
    expect(publish).not.toHaveBeenCalled();
  });

  it("deletes on unpublish when auto delete on unpublish is on", async () => {
    const remove = vi.fn().mockResolvedValue({ ok: true });

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "unpublish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: defaultSettings,
          published: null,
          draft: { articleId: "apple-1" },
        }),
        remove,
      },
    );

    expect(result).toEqual({ deleted: true });
    expect(remove).toHaveBeenCalledWith("article-1");
  });

  it("skips unpublish deletion when the flag is off", async () => {
    const remove = vi.fn();

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "unpublish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: { ...defaultSettings, autoDeleteOnUnpublish: false },
          published: null,
          draft: { articleId: "apple-1" },
        }),
        remove,
      },
    );

    expect(result).toEqual({ skipped: "auto_delete_on_unpublish_disabled" });
    expect(remove).not.toHaveBeenCalled();
  });

  it("deletes on document delete when auto delete on delete is on", async () => {
    const remove = vi.fn().mockResolvedValue({ ok: true });

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "delete" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: defaultSettings,
          published: { articleId: "apple-1", topicIds: [] },
          draft: null,
        }),
        remove,
      },
    );

    expect(result).toEqual({ deleted: true });
    expect(remove).toHaveBeenCalledWith("article-1");
  });

  it("skips delete-transition deletion when the flag is off", async () => {
    const remove = vi.fn();

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "delete" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: { ...defaultSettings, autoDeleteOnDelete: false },
          published: { articleId: "apple-1", topicIds: [] },
          draft: null,
        }),
        remove,
      },
    );

    expect(result).toEqual({ skipped: "auto_delete_on_delete_disabled" });
    expect(remove).not.toHaveBeenCalled();
  });

  it("skips deletion when nothing was ever published to Apple News", async () => {
    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "delete" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: defaultSettings,
          published: null,
          draft: null,
        }),
      },
    );

    expect(result).toEqual({ skipped: "not_on_apple_news" });
  });

  it("treats a delete with a surviving draft as an unpublish", async () => {
    const remove = vi.fn();

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "delete" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: { ...defaultSettings, autoDeleteOnUnpublish: false },
          published: null,
          draft: { articleId: "apple-1" },
        }),
        remove,
      },
    );

    expect(result).toEqual({ skipped: "auto_delete_on_unpublish_disabled" });
    expect(remove).not.toHaveBeenCalled();
  });

  it("deletes using the webhook articleId when the document is already gone", async () => {
    const remove = vi.fn().mockResolvedValue({ ok: true });

    const result = await runAppleNewsAutosync(
      {
        documentId: "article-1",
        transition: "delete",
        storedArticleId: "apple-9",
      },
      {
        configured: true,
        readClient: snapshotClient({
          settings: defaultSettings,
          published: null,
          draft: null,
        }),
        remove,
      },
    );

    expect(result).toEqual({ deleted: true });
    expect(remove).toHaveBeenCalledWith("article-1");
  });

  it("reports a failure message when the gated publish fails", async () => {
    const publish = vi.fn().mockResolvedValue({
      ok: false,
      code: "PUBLISH_FAILED",
      message: "boom",
    });

    const result = await runAppleNewsAutosync(
      { documentId: "article-1", transition: "publish" },
      {
        configured: true,
        readClient: snapshotClient({
          settings: defaultSettings,
          published: { articleId: null, topicIds: [] },
          draft: null,
        }),
        publish,
      },
    );

    expect(result).toEqual({ failed: "boom" });
  });
});
