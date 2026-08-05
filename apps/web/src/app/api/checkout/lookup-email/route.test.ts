import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockLookupEmailExists = vi.hoisted(() => vi.fn());
vi.mock("@/lib/checkout/lookup-email", () => ({
  lookupEmailExists: mockLookupEmailExists,
}));

const mockCheckRateLimit = vi.hoisted(() => vi.fn());
vi.mock("@vercel/firewall", () => ({ checkRateLimit: mockCheckRateLimit }));

import { POST } from "./route";

function request(body: unknown) {
  return new NextRequest("https://example.com/api/checkout/lookup-email", {
    method: "POST",
    body: JSON.stringify(body),
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": "203.0.113.9",
    },
  });
}

describe("POST /api/checkout/lookup-email", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCheckRateLimit.mockResolvedValue({ rateLimited: false });
    mockLookupEmailExists.mockResolvedValue(true);
  });

  it("rejects an invalid email", async () => {
    const response = await POST(request({ email: "not-an-email" }));
    expect(response.status).toBe(400);
    expect(mockLookupEmailExists).not.toHaveBeenCalled();
  });

  it("answers with the normalized address's existence", async () => {
    const response = await POST(request({ email: " Reader@Example.com " }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ exists: true });
    expect(mockLookupEmailExists).toHaveBeenCalledWith("reader@example.com");
  });

  it("counts each request against an ip bucket and an address bucket", async () => {
    await POST(request({ email: "reader@example.com" }));

    expect(mockCheckRateLimit).toHaveBeenCalledWith(
      "public-email-ip",
      expect.objectContaining({ rateLimitKey: undefined }),
    );
    expect(mockCheckRateLimit).toHaveBeenCalledWith(
      "public-email-address",
      expect.objectContaining({ rateLimitKey: "reader@example.com" }),
    );
  });

  it("discloses nothing once the ip is over its limit", async () => {
    mockCheckRateLimit.mockImplementation((ruleId: string) =>
      Promise.resolve({ rateLimited: ruleId === "public-email-ip" }),
    );

    const response = await POST(request({ email: "reader@example.com" }));

    expect(response.status).toBe(429);
    expect(mockLookupEmailExists).not.toHaveBeenCalled();
  });

  it("discloses nothing once the address is over its limit", async () => {
    mockCheckRateLimit.mockImplementation((ruleId: string) =>
      Promise.resolve({ rateLimited: ruleId === "public-email-address" }),
    );

    const response = await POST(request({ email: "reader@example.com" }));

    expect(response.status).toBe(429);
    expect(mockLookupEmailExists).not.toHaveBeenCalled();
  });

  it("serves the lookup when the firewall check fails", async () => {
    mockCheckRateLimit.mockRejectedValue(new Error("firewall unavailable"));
    mockLookupEmailExists.mockResolvedValue(false);

    const response = await POST(request({ email: "reader@example.com" }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ exists: false });
  });
});
