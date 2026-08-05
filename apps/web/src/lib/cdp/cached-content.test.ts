import { describe, expect, it, vi } from "vitest";

const mockRevalidateTag = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => ({
  cacheTag: vi.fn(),
  cacheLife: vi.fn(),
  revalidateTag: mockRevalidateTag,
}));
vi.mock("@/sanity/sync-client", () => ({
  getSyncClient: () => ({ fetch: vi.fn() }),
}));

import {
  bustCachedContent,
  contentCacheTag,
  resolveDoc,
} from "@/lib/cdp/cached-content";

describe("contentCacheTag", () => {
  it("namespaces the id under a single shared cache key", () => {
    expect(contentCacheTag("article-1")).toBe("cdp-content-updated:article-1");
  });
});

describe("bustCachedContent", () => {
  it("revalidates the content cache tag immediately", () => {
    mockRevalidateTag.mockClear();

    bustCachedContent("article-1");

    expect(mockRevalidateTag).toHaveBeenCalledWith(
      "cdp-content-updated:article-1",
      { expire: 0 },
    );
  });
});

describe("resolveDoc", () => {
  it("returns the cached doc without revalidating when it is at least as new as the event", async () => {
    mockRevalidateTag.mockClear();
    const doc = { _updatedAt: "2026-06-12T18:00:00.000Z" };
    const getCached = vi.fn().mockResolvedValue(doc);

    const result = await resolveDoc(
      "article-1",
      "2026-06-10T00:00:00.000Z",
      getCached,
    );

    expect(result).toBe(doc);
    expect(getCached).toHaveBeenCalledTimes(1);
    expect(mockRevalidateTag).not.toHaveBeenCalled();
  });

  it("revalidates and refetches when the cached doc is stale", async () => {
    mockRevalidateTag.mockClear();
    const staleDoc = { _updatedAt: "2026-06-10T00:00:00.000Z" };
    const freshDoc = { _updatedAt: "2026-06-12T18:00:00.000Z" };
    const getCached = vi
      .fn()
      .mockResolvedValueOnce(staleDoc)
      .mockResolvedValueOnce(freshDoc);

    const result = await resolveDoc(
      "article-1",
      "2026-06-12T18:00:00.000Z",
      getCached,
    );

    expect(result).toBe(freshDoc);
    expect(getCached).toHaveBeenCalledTimes(2);
    expect(mockRevalidateTag).toHaveBeenCalledWith(
      "cdp-content-updated:article-1",
      { expire: 0 },
    );
  });

  it("revalidates and refetches when the cache has no doc", async () => {
    mockRevalidateTag.mockClear();
    const freshDoc = { _updatedAt: "2026-06-12T18:00:00.000Z" };
    const getCached = vi
      .fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(freshDoc);

    const result = await resolveDoc(
      "article-1",
      "2026-06-12T18:00:00.000Z",
      getCached,
    );

    expect(result).toBe(freshDoc);
    expect(mockRevalidateTag).toHaveBeenCalledWith(
      "cdp-content-updated:article-1",
      { expire: 0 },
    );
  });
});
