import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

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

const mockIsRateLimited = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/rate-limit", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isRateLimited: mockIsRateLimited,
}));

const mockDrainOutbox = vi.hoisted(() => vi.fn());
vi.mock("@/lib/follows/drain-outbox", () => ({
  drainOutbox: mockDrainOutbox,
  drainBudgetMs: (maxDurationSeconds: number) =>
    (maxDurationSeconds - 15) * 1000,
}));

import { POST } from "./route";

function request(body: unknown) {
  return new NextRequest("https://example.com/api/newsletter-subscriptions", {
    method: "POST",
    body: JSON.stringify(body),
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": "203.0.113.9",
      cookie: "nr_anonymous_id=anon-1",
    },
  });
}

describe("POST /api/newsletter-subscriptions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsRateLimited.mockResolvedValue(false);
    mockSet.mockResolvedValue(undefined);
  });

  it("rejects an invalid email", async () => {
    const response = await POST(
      request({ email: "not-an-email", newsletterId: "nl-1" }),
    );
    expect(response.status).toBe(400);
    expect(mockSet).not.toHaveBeenCalled();
  });

  it("rate-limits by ip and email", async () => {
    mockIsRateLimited.mockResolvedValueOnce(true);
    const response = await POST(
      request({ email: "reader@example.com", newsletterId: "nl-1" }),
    );
    expect(response.status).toBe(429);
    expect(mockSet).not.toHaveBeenCalled();
  });

  it("stores an anonymous subscribe-only row and schedules a drain", async () => {
    const response = await POST(
      request({ email: "Reader@Example.com", newsletterId: "nl-1" }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ subscribed: true });
    expect(mockSet).toHaveBeenCalledWith({
      email: "reader@example.com",
      newsletterId: "nl-1",
      subscribed: true,
      userId: null,
      anonymousId: "anon-1",
    });
    expect(mockAfter).toHaveBeenCalledTimes(1);
  });
});
