import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockAfter = vi.hoisted(() => vi.fn());
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  after: mockAfter,
}));

const mockAuth = vi.hoisted(() => vi.fn());
vi.mock("@clerk/nextjs/server", () => ({
  auth: mockAuth,
}));

const mockEnv = vi.hoisted(() => ({ DATABASE_URL: "postgres://test" }));
vi.mock("@/env", () => ({
  env: mockEnv,
}));

const mockRegister = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/store", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  dbStore: { deviceTokens: { register: mockRegister } },
}));

const mockDrainOutbox = vi.hoisted(() => vi.fn());
vi.mock("@/lib/follows/drain-outbox", () => ({
  drainOutbox: mockDrainOutbox,
  drainBudgetMs: (maxDurationSeconds: number) =>
    (maxDurationSeconds - 15) * 1000,
}));

const mockIsRateLimited = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/rate-limit", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isRateLimited: mockIsRateLimited,
}));

import { POST } from "./route";

function request(body: unknown) {
  return new NextRequest("https://example.com/api/me/device-tokens", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
}

describe("POST /api/me/device-tokens", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockEnv.DATABASE_URL = "postgres://test";
    mockAuth.mockResolvedValue({ isAuthenticated: true, userId: "user_1" });
    mockRegister.mockResolvedValue({ enqueued: true });
    mockIsRateLimited.mockResolvedValue(false);
  });

  it("rejects a body with an unknown platform", async () => {
    const response = await POST(request({ token: "abc", platform: "windows" }));
    expect(response.status).toBe(400);
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("rejects an empty token", async () => {
    const response = await POST(request({ token: "", platform: "ios" }));
    expect(response.status).toBe(400);
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("rejects an over-long token", async () => {
    const response = await POST(
      request({ token: "x".repeat(4097), platform: "ios" }),
    );
    expect(response.status).toBe(400);
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("requires an authenticated user", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });
    const response = await POST(request({ token: "abc", platform: "ios" }));
    expect(response.status).toBe(401);
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("returns 503 when the database is not configured", async () => {
    mockEnv.DATABASE_URL = undefined as unknown as string;
    const response = await POST(request({ token: "abc", platform: "ios" }));
    expect(response.status).toBe(503);
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("rate-limits per user and does not register when over the limit", async () => {
    mockIsRateLimited.mockResolvedValue(true);
    const response = await POST(request({ token: "abc", platform: "ios" }));
    expect(response.status).toBe(429);
    expect(mockIsRateLimited).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ rateLimitKey: "user_1" }),
    );
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("registers the token against the signed-in user and returns 204", async () => {
    const response = await POST(
      request({ token: "device-token-xyz", platform: "android" }),
    );

    expect(response.status).toBe(204);
    expect(mockRegister).toHaveBeenCalledWith({
      token: "device-token-xyz",
      platform: "android",
      userId: "user_1",
    });
    expect(mockAfter).toHaveBeenCalledTimes(1);
  });

  it("does not schedule a drain on a no-op re-registration", async () => {
    mockRegister.mockResolvedValue({ enqueued: false });

    const response = await POST(
      request({ token: "device-token-xyz", platform: "ios" }),
    );

    expect(response.status).toBe(204);
    expect(mockAfter).not.toHaveBeenCalled();
  });
});
