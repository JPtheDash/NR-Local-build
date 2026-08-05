import { beforeEach, describe, expect, it, vi } from "vitest";

import { ANONYMOUS_ID_FALLBACK } from "@/lib/auth/anonymous-id";
import { getRecombeeUserId } from "@/lib/recombee/recombee-user-id";

const mockAuth = vi.hoisted(() => vi.fn());
const mockCookieGet = vi.hoisted(() => vi.fn());

vi.mock("@clerk/nextjs/server", () => ({
  auth: mockAuth,
}));

vi.mock("next/headers", () => ({
  cookies: () => Promise.resolve({ get: mockCookieGet }),
}));

beforeEach(() => {
  mockAuth.mockReset();
  mockCookieGet.mockReset();
});

describe("getRecombeeUserId", () => {
  it("returns the Clerk user id when signed in", async () => {
    mockAuth.mockResolvedValue({ userId: "user_123" });
    mockCookieGet.mockReturnValue({ value: "anon-xyz" });

    expect(await getRecombeeUserId()).toBe("user_123");
  });

  it("returns the anonymous cookie id when signed out", async () => {
    mockAuth.mockResolvedValue({ userId: null });
    mockCookieGet.mockReturnValue({ value: "anon-xyz" });

    expect(await getRecombeeUserId()).toBe("anon-xyz");
  });

  it("falls back to the shared anonymous id when no cookie is present", async () => {
    mockAuth.mockResolvedValue({ userId: null });
    // mockCookieGet is reset in beforeEach and returns undefined by default.

    expect(await getRecombeeUserId()).toBe(ANONYMOUS_ID_FALLBACK);
  });
});
