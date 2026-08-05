import { beforeEach, describe, expect, it, vi } from "vitest";

const mockCheckRateLimit = vi.hoisted(() => vi.fn());
vi.mock("@vercel/firewall", () => ({ checkRateLimit: mockCheckRateLimit }));

import { isRateLimited } from "@/lib/api/rate-limit";

const request = new Request("https://example.com/api/newsletter-subscriptions");

describe("isRateLimited", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns true when the firewall reports the caller over the limit", async () => {
    mockCheckRateLimit.mockResolvedValue({ rateLimited: true });
    await expect(isRateLimited("rule-1", { request })).resolves.toBe(true);
  });

  it("returns false when the firewall reports the caller under the limit", async () => {
    mockCheckRateLimit.mockResolvedValue({ rateLimited: false });
    await expect(isRateLimited("rule-1", { request })).resolves.toBe(false);
  });

  it("passes the custom rate limit key through to the firewall", async () => {
    mockCheckRateLimit.mockResolvedValue({ rateLimited: false });
    await isRateLimited("rule-1", {
      request,
      rateLimitKey: "reader@example.com",
    });
    expect(mockCheckRateLimit).toHaveBeenCalledWith("rule-1", {
      request,
      rateLimitKey: "reader@example.com",
    });
  });

  it("fails open when the rule is not configured", async () => {
    mockCheckRateLimit.mockResolvedValue({
      rateLimited: false,
      error: "not-found",
    });
    await expect(isRateLimited("rule-1", { request })).resolves.toBe(false);
  });

  it("fails open when the firewall check throws", async () => {
    mockCheckRateLimit.mockRejectedValue(new Error("boom"));
    await expect(isRateLimited("rule-1", { request })).resolves.toBe(false);
  });
});
