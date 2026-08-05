import { beforeEach, describe, expect, it, vi } from "vitest";

const mockClerkClient = vi.hoisted(() => vi.fn());

vi.mock("@clerk/nextjs/server", () => ({
  clerkClient: mockClerkClient,
}));

vi.mock("@/lib/recurly/client", () => ({
  getRecurlyClient: vi.fn(),
}));

import { getClerkUserId, resolveUserEmail } from "@/lib/identity";

describe("getClerkUserId", () => {
  it("returns the clerk_user_id custom field when present", () => {
    expect(
      getClerkUserId({
        code: "legacy-code",
        customFields: [{ name: "clerk_user_id", value: "user_from_field" }],
      }),
    ).toBe("user_from_field");
  });

  it("falls back to account code when it matches a Clerk user id", () => {
    expect(
      getClerkUserId({
        code: "user_2abc123xyz",
        customFields: [],
      }),
    ).toBe("user_2abc123xyz");
  });

  it("returns null when no Clerk mapping exists", () => {
    expect(
      getClerkUserId({
        code: "legacy-account",
        customFields: [],
      }),
    ).toBeNull();
  });
});

describe("resolveUserEmail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the Clerk primary email when present", async () => {
    mockClerkClient.mockResolvedValue({
      users: {
        getUser: vi.fn().mockResolvedValue({
          primaryEmailAddress: { emailAddress: "user@example.com" },
        }),
      },
    });

    await expect(resolveUserEmail("user_123")).resolves.toBe(
      "user@example.com",
    );
  });

  it("falls back to the provided email when Clerk has none", async () => {
    mockClerkClient.mockResolvedValue({
      users: {
        getUser: vi.fn().mockResolvedValue({
          primaryEmailAddress: null,
        }),
      },
    });

    await expect(
      resolveUserEmail("user_123", "fallback@example.com"),
    ).resolves.toBe("fallback@example.com");
  });
});
