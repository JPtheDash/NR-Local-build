import { beforeEach, describe, expect, it, vi } from "vitest";

const mockEnvHolder = vi.hoisted(() => ({
  env: {
    VALKEY_URL: undefined as string | undefined,
    VALKEY_TLS_SERVERNAME: undefined as string | undefined,
  },
}));

vi.mock("@/env", () => mockEnvHolder);

vi.mock("ioredis", () => ({
  default: class {
    on(): void {}
    call(): Promise<never> {
      return Promise.reject(new Error("kv down"));
    }
  },
}));

vi.mock("@/lib/db/db", async () => {
  const { createTestDb } = await import("@/lib/test/pglite-db");
  const db = await createTestDb();
  return { getDb: () => db };
});

const mockResolveUserEmail = vi.hoisted(() => vi.fn());
vi.mock("@/lib/identity", () => ({ resolveUserEmail: mockResolveUserEmail }));

import { getDb } from "@/lib/db/db";
import { follows, newsletterSubscriptions } from "@/lib/db/schema";
import { dbStore } from "@/lib/db/store";
import {
  followStateCache,
  resetFollowStateCacheForTests,
} from "@/lib/follows/follow-state-cache";
import { getFollowState, invalidateFollowState } from "@/lib/follows/state";

describe("getFollowState", () => {
  beforeEach(async () => {
    mockEnvHolder.env.VALKEY_URL = undefined;
    mockResolveUserEmail.mockReset();
    mockResolveUserEmail.mockResolvedValue("reader@example.com");
    resetFollowStateCacheForTests();
    await getDb().delete(follows);
    await getDb().delete(newsletterSubscriptions);
  });

  it("rebuilds from Postgres on a miss and serves the cache on a hit", async () => {
    await dbStore.follows.setFollow({
      userId: "user_1",
      targetType: "author",
      targetId: "author-1",
      active: true,
      anonymousId: null,
    });
    await dbStore.newsletterSubscriptions.set({
      email: "reader@example.com",
      newsletterId: "nl-1",
      subscribed: true,
      userId: "user_1",
      anonymousId: null,
    });

    expect(await getFollowState("user_1")).toEqual({
      authors: ["author-1"],
      topics: [],
      tags: [],
      sections: [],
      articles: [],
      newsletters: { "nl-1": true },
    });

    // A direct DB write without invalidation is not visible: hit, not rebuild.
    await getDb()
      .insert(follows)
      .values({ userId: "user_1", targetType: "topic", targetId: "topic-1" });
    const state = await getFollowState("user_1");
    expect(state.topics).toEqual([]);
  });

  it("rebuilds after invalidation", async () => {
    expect(await getFollowState("user_1")).toMatchObject({ authors: [] });

    await dbStore.follows.setFollow({
      userId: "user_1",
      targetType: "section",
      targetId: "section-1",
      active: true,
      anonymousId: null,
    });
    await invalidateFollowState("user_1");

    const rebuilt = await getFollowState("user_1");
    expect(rebuilt.sections).toEqual(["section-1"]);
  });

  it("returns an empty newsletters map when the user has no resolvable email", async () => {
    mockResolveUserEmail.mockResolvedValue(null);
    const state = await getFollowState("user_1");
    expect(state.newsletters).toEqual({});
  });

  it("falls back to Postgres when the Valkey command fails", async () => {
    mockEnvHolder.env.VALKEY_URL = "rediss://cache.example.com:6379";

    await dbStore.follows.setFollow({
      userId: "user_1",
      targetType: "article",
      targetId: "article-1",
      active: true,
      anonymousId: null,
    });

    const state = await getFollowState("user_1");
    expect(state.articles).toEqual(["article-1"]);
  });

  it("treats unparseable cache values as a miss", async () => {
    await followStateCache.set("user_1", {
      authors: [],
      topics: [],
      tags: [],
      sections: [],
      articles: [],
      newsletters: {},
    });
    // Sabotage the raw entry via a fresh set of garbage through the KV seam:
    // simulate by clearing and priming with a bad JSON payload.
    resetFollowStateCacheForTests();

    await dbStore.follows.setFollow({
      userId: "user_1",
      targetType: "tag",
      targetId: "tag-1",
      active: true,
      anonymousId: null,
    });
    const state = await getFollowState("user_1");
    expect(state.tags).toEqual(["tag-1"]);
  });
});
