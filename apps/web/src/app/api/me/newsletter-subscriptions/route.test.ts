import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockAuth = vi.hoisted(() => vi.fn());
const mockClerkClient = vi.hoisted(() => vi.fn());
vi.mock("@clerk/nextjs/server", () => ({
  auth: mockAuth,
  clerkClient: mockClerkClient,
}));

const mockAfter = vi.hoisted(() => vi.fn());
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  after: mockAfter,
}));

vi.mock("@/env", () => ({
  env: { DATABASE_URL: "postgres://test" },
}));

const mockSet = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/store", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  dbStore: { newsletterSubscriptions: { set: mockSet } },
}));

const mockGetFollowState = vi.hoisted(() => vi.fn());
const mockInvalidate = vi.hoisted(() => vi.fn());
vi.mock("@/lib/follows/state", () => ({
  getFollowState: mockGetFollowState,
  invalidateFollowState: mockInvalidate,
}));

const mockDrainOutbox = vi.hoisted(() => vi.fn());
vi.mock("@/lib/follows/drain-outbox", () => ({
  drainOutbox: mockDrainOutbox,
  drainBudgetMs: (maxDurationSeconds: number) =>
    (maxDurationSeconds - 15) * 1000,
}));

import { POST } from "./route";

const STATE = {
  authors: [],
  topics: [],
  tags: [],
  sections: [],
  articles: [],
  newsletters: { "nl-1": true },
};

function request(body: unknown) {
  return new NextRequest(
    "https://example.com/api/me/newsletter-subscriptions",
    {
      method: "POST",
      body: JSON.stringify(body),
      headers: {
        "Content-Type": "application/json",
        cookie: "nr_anonymous_id=anon-1",
      },
    },
  );
}

describe("POST /api/me/newsletter-subscriptions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue({ isAuthenticated: true, userId: "user_1" });
    mockClerkClient.mockResolvedValue({
      users: {
        getUser: vi.fn().mockResolvedValue({
          primaryEmailAddress: { emailAddress: "Reader@Example.com" },
        }),
      },
    });
    mockGetFollowState.mockResolvedValue(STATE);
    mockSet.mockResolvedValue(undefined);
    mockInvalidate.mockResolvedValue(undefined);
  });

  it("rejects an invalid body", async () => {
    const response = await POST(request({ newsletterId: "" }));
    expect(response.status).toBe(400);
  });

  it("rejects anonymous users", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });
    const response = await POST(
      request({ newsletterId: "nl-1", subscribed: true }),
    );
    expect(response.status).toBe(401);
  });

  it("rejects users without a primary email", async () => {
    mockClerkClient.mockResolvedValue({
      users: {
        getUser: vi.fn().mockResolvedValue({ primaryEmailAddress: null }),
      },
    });
    const response = await POST(
      request({ newsletterId: "nl-1", subscribed: true }),
    );
    expect(response.status).toBe(400);
  });

  it("upserts against the lowercased primary email and returns state", async () => {
    const response = await POST(
      request({ newsletterId: "nl-1", subscribed: true }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(STATE);
    expect(mockSet).toHaveBeenCalledWith({
      email: "reader@example.com",
      newsletterId: "nl-1",
      subscribed: true,
      userId: "user_1",
      anonymousId: "anon-1",
    });
    expect(mockInvalidate).toHaveBeenCalledWith("user_1");
    expect(mockAfter).toHaveBeenCalledTimes(1);
  });

  it("upserts multiple newsletter ids in one request", async () => {
    const response = await POST(
      request({ newsletterIds: ["nl-1", "nl-2", "nl-1"], subscribed: true }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(STATE);
    expect(mockSet).toHaveBeenCalledTimes(2);
    expect(mockSet).toHaveBeenNthCalledWith(1, {
      email: "reader@example.com",
      newsletterId: "nl-1",
      subscribed: true,
      userId: "user_1",
      anonymousId: "anon-1",
    });
    expect(mockSet).toHaveBeenNthCalledWith(2, {
      email: "reader@example.com",
      newsletterId: "nl-2",
      subscribed: true,
      userId: "user_1",
      anonymousId: "anon-1",
    });
    expect(mockInvalidate).toHaveBeenCalledWith("user_1");
    expect(mockAfter).toHaveBeenCalledTimes(1);
  });

  it("rejects an empty newsletterIds array", async () => {
    const response = await POST(
      request({ newsletterIds: [], subscribed: true }),
    );
    expect(response.status).toBe(400);
    expect(mockSet).not.toHaveBeenCalled();
  });
});
