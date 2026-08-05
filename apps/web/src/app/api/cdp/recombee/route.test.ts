import type { ItemValues } from "@nr/recombee/item-values";
import {
  ARTICLE_SYNC_QUERY,
  EVENT_SYNC_QUERY,
  PERSON_SYNC_QUERY,
  TOPIC_SYNC_QUERY,
  VIDEO_SERIES_SYNC_QUERY,
} from "@nr/sanity/queries";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "./route";

const mockSyncItem = vi.hoisted(() => vi.fn());
const mockFetch = vi.hoisted(() => vi.fn());
const mockEnv = vi.hoisted(() => {
  const env: Record<string, string | undefined> = {
    CDP_CONTENT_RELAY_SECRET: "relay-secret",
  };
  return { env };
});

vi.mock("@nr/recombee/sync-item", () => ({ syncItem: mockSyncItem }));
vi.mock("@/env", () => mockEnv);
vi.mock("@/lib/recombee/client", () => ({
  isRecombeeConfigured: () => true,
  getRecombeeClient: () => ({}),
}));
vi.mock("@/sanity/sync-client", () => ({
  getSyncClient: () => ({ fetch: mockFetch }),
}));
vi.mock("next/cache", () => ({
  cacheTag: vi.fn(),
  cacheLife: vi.fn(),
  revalidateTag: vi.fn(),
}));

const validHeaders = { "x-cdp-secret": "relay-secret" };

// The document is at least as new as the event, so the resolver returns the
// cached copy without a second fetch.
const fakeDoc = {
  _id: "doc-1",
  _createdAt: "2026-06-10T08:00:00.000Z",
  _updatedAt: "2026-06-12T18:00:00.000Z",
};

// syncItem is mocked, so replicate the one behaviour the dispatch relies on:
// an upsert resolves the item values; a delete never does.
let lastResolved: ItemValues | null = null;

const deliver = (
  body: unknown,
  headers: Record<string, string> = validHeaders,
) =>
  POST(
    new NextRequest("https://example.com/api/cdp/recombee", {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  mockSyncItem.mockReset();
  mockFetch.mockReset();
  lastResolved = null;
  mockFetch.mockResolvedValue(fakeDoc);
  mockSyncItem.mockImplementation(
    async ({
      operation,
      resolveItemValues,
    }: {
      operation: "upsert" | "delete";
      resolveItemValues: () => Promise<ItemValues | null>;
    }) => {
      if (operation !== "delete") {
        lastResolved = await resolveItemValues();
      }
    },
  );
  mockEnv.env.CDP_CONTENT_RELAY_SECRET = "relay-secret";
});

describe("POST /api/cdp/recombee — envelope", () => {
  it("rejects an unparseable envelope with 400", async () => {
    const response = await deliver({ type: "track", event: "Nope" });

    expect(response.status).toBe(400);
    expect(mockSyncItem).not.toHaveBeenCalled();
  });

  it("ignores a draft document without syncing", async () => {
    const response = await deliver({
      type: "track",
      event: "Content Changed",
      properties: {
        id: "drafts.doc-1",
        cmsContentType: "article",
        operation: "upsert",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(await response.json()).toEqual({ message: "Ignored" });
    expect(mockSyncItem).not.toHaveBeenCalled();
  });

  it("returns 401 when the secret is wrong", async () => {
    const response = await deliver(
      {
        type: "track",
        event: "Content Changed",
        properties: {
          id: "doc-1",
          cmsContentType: "article",
          operation: "upsert",
          updatedAt: "2026-06-12T18:00:00.000Z",
        },
      },
      { "x-cdp-secret": "wrong" },
    );

    expect(response.status).toBe(401);
    expect(mockSyncItem).not.toHaveBeenCalled();
  });
});

describe("POST /api/cdp/recombee — dispatch by content type", () => {
  it("maps a legacy Article Changed event as an article", async () => {
    const response = await deliver({
      type: "track",
      event: "Article Changed",
      properties: {
        articleId: "article-1",
        operation: "upsert",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(response.status).toBe(200);
    expect(mockSyncItem).toHaveBeenCalledWith(
      expect.objectContaining({ itemId: "article-1", operation: "upsert" }),
    );
    expect(mockFetch).toHaveBeenCalledWith(ARTICLE_SYNC_QUERY, {
      id: "article-1",
    });
    expect(lastResolved?.cmsContentType).toBe("article");
  });

  it("dispatches a Content Changed event to the event query and mapper", async () => {
    await deliver({
      type: "track",
      event: "Content Changed",
      properties: {
        id: "event-1",
        cmsContentType: "events",
        operation: "upsert",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(mockFetch).toHaveBeenCalledWith(EVENT_SYNC_QUERY, { id: "event-1" });
    expect(lastResolved?.cmsContentType).toBe("events");
  });

  it("dispatches a Content Changed event to the video series query and mapper", async () => {
    await deliver({
      type: "track",
      event: "Content Changed",
      properties: {
        id: "video-series-1",
        cmsContentType: "videoSeries",
        operation: "upsert",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(mockFetch).toHaveBeenCalledWith(VIDEO_SERIES_SYNC_QUERY, {
      id: "video-series-1",
    });
    expect(lastResolved?.cmsContentType).toBe("videoSeries");
  });

  it("dispatches a Content Changed event to the person query and mapper", async () => {
    await deliver({
      type: "track",
      event: "Content Changed",
      properties: {
        id: "person-1",
        cmsContentType: "person",
        operation: "upsert",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(mockFetch).toHaveBeenCalledWith(PERSON_SYNC_QUERY, {
      id: "person-1",
    });
    expect(lastResolved?.cmsContentType).toBe("person");
  });

  it("dispatches a Content Changed event to the topic query and mapper", async () => {
    await deliver({
      type: "track",
      event: "Content Changed",
      properties: {
        id: "topic-politics",
        cmsContentType: "topic",
        operation: "upsert",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(mockFetch).toHaveBeenCalledWith(TOPIC_SYNC_QUERY, {
      id: "topic-politics",
    });
    expect(lastResolved?.cmsContentType).toBe("topic");
  });

  it("does not resolve item values for a delete", async () => {
    await deliver({
      type: "track",
      event: "Content Changed",
      properties: {
        id: "article-1",
        cmsContentType: "article",
        operation: "delete",
        updatedAt: "2026-06-12T18:00:00.000Z",
      },
    });

    expect(mockSyncItem).toHaveBeenCalledWith(
      expect.objectContaining({ itemId: "article-1", operation: "delete" }),
    );
    expect(mockFetch).not.toHaveBeenCalled();
    expect(lastResolved).toBeNull();
  });
});
