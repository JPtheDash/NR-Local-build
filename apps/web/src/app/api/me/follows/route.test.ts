import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockAuth = vi.hoisted(() => vi.fn());
vi.mock("@clerk/nextjs/server", () => ({ auth: mockAuth }));

const mockAfter = vi.hoisted(() => vi.fn());
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  after: mockAfter,
}));

vi.mock("@/env", () => ({
  env: { DATABASE_URL: "postgres://test" },
}));

const mockSetFollow = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/store", () => ({
  dbStore: { follows: { setFollow: mockSetFollow } },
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
  authors: ["person-1"],
  topics: [],
  tags: [],
  sections: [],
  articles: [],
  newsletters: {},
};

function request(body: unknown, cookies?: Record<string, string>) {
  const headers = new Headers({ "Content-Type": "application/json" });
  if (cookies != null) {
    headers.set(
      "cookie",
      Object.entries(cookies)
        .map(([name, value]) => `${name}=${value}`)
        .join("; "),
    );
  }
  return new NextRequest("https://example.com/api/me/follows", {
    method: "POST",
    body: JSON.stringify(body),
    headers,
  });
}

describe("POST /api/me/follows", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue({ isAuthenticated: true, userId: "user_1" });
    mockGetFollowState.mockResolvedValue(STATE);
    mockSetFollow.mockResolvedValue(undefined);
    mockInvalidate.mockResolvedValue(undefined);
  });

  it("rejects an invalid body", async () => {
    const response = await POST(request({ targetType: "nope" }));
    expect(response.status).toBe(400);
    expect(mockSetFollow).not.toHaveBeenCalled();
  });

  it("rejects anonymous users", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });
    const response = await POST(
      request({ targetType: "author", targetId: "person-1", action: "follow" }),
    );
    expect(response.status).toBe(401);
  });

  it("writes the follow, invalidates the cache, schedules a drain, and returns state", async () => {
    const response = await POST(
      request(
        { targetType: "author", targetId: "person-1", action: "follow" },
        { nr_anonymous_id: "anon-1" },
      ),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(STATE);
    expect(mockSetFollow).toHaveBeenCalledWith({
      userId: "user_1",
      targetType: "author",
      targetId: "person-1",
      active: true,
      anonymousId: "anon-1",
    });
    expect(mockInvalidate).toHaveBeenCalledWith("user_1");
    expect(mockAfter).toHaveBeenCalledTimes(1);
  });

  it("maps unfollow to an inactive write", async () => {
    await POST(
      request({ targetType: "tag", targetId: "tag-1", action: "unfollow" }),
    );
    expect(mockSetFollow).toHaveBeenCalledWith(
      expect.objectContaining({ active: false, anonymousId: null }),
    );
  });
});
