import { beforeEach, describe, expect, it, vi } from "vitest";

import { DELETE } from "./route";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  clerkClient: vi.fn(),
  deleteUser: vi.fn(),
  env: { CLERK_SECRET_KEY: "sk_test_local" },
}));

vi.mock("@clerk/nextjs/server", () => ({
  auth: mocks.auth,
  clerkClient: mocks.clerkClient,
}));

vi.mock("@/env", () => ({
  env: mocks.env,
}));

beforeEach(() => {
  mocks.auth.mockReset();
  mocks.clerkClient.mockReset();
  mocks.deleteUser.mockReset();
  mocks.env.CLERK_SECRET_KEY = "sk_test_local";
  mocks.auth.mockResolvedValue({
    isAuthenticated: true,
    userId: "user_123",
  });
  mocks.clerkClient.mockResolvedValue({
    users: { deleteUser: mocks.deleteUser },
  });
  mocks.deleteUser.mockResolvedValue(undefined);
});

describe("DELETE /api/delete-me", () => {
  it("is unavailable for production Clerk instances", async () => {
    mocks.env.CLERK_SECRET_KEY = "sk_live_production";

    const response = await DELETE();

    expect(response.status).toBe(404);
    expect(mocks.auth).not.toHaveBeenCalled();
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });

  it("requires an authenticated Clerk user", async () => {
    mocks.auth.mockResolvedValue({
      isAuthenticated: false,
      userId: null,
    });

    const response = await DELETE();

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      error: {
        code: "UNAUTHENTICATED",
        message: "Sign in before deleting.",
      },
    });
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });

  it("deletes only the authenticated Clerk user", async () => {
    const response = await DELETE();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(mocks.deleteUser).toHaveBeenCalledExactlyOnceWith("user_123");
  });

  it("returns an error when Clerk cannot delete the user", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.deleteUser.mockRejectedValue(new Error("Clerk is unavailable"));

    const response = await DELETE();

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: {
        code: "INTERNAL",
        message: "Failed to delete the Clerk user.",
      },
    });
  });
});
