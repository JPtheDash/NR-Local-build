import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as entitlements from "@/lib/entitlements";
import { GET } from "./route";

const mockAuth = vi.hoisted(() => vi.fn());

vi.mock("@/env", () => ({
  env: {
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_publishable_key",
    NEXT_PUBLIC_SITE_URL: "https://example.com",
  },
}));

vi.mock("@clerk/nextjs/server", () => ({
  auth: mockAuth,
}));

const deliver = (search = "") =>
  GET(new NextRequest(`https://example.com/api/entitlements/me${search}`));

const freshEntitlement = {
  status: "granted" as const,
  exp: Math.floor(Date.now() / 1000) + 3600,
};

beforeEach(() => {
  mockAuth.mockReset();
  vi.restoreAllMocks();
});

describe("GET /api/entitlements/me", () => {
  it("returns 401 when the user is not authenticated", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });

    const response = await deliver();

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      error: { code: "UNAUTHENTICATED" },
    });
  });

  it("returns 400 for an empty scope query param", async () => {
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user_1",
      sessionClaims: {},
    });

    const response = await deliver("?scope=");

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns a scoped entitlement without healing when the lease is fresh", async () => {
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user_1",
      sessionClaims: { ents: { dca: freshEntitlement } },
    });
    const getEntitlement = vi
      .spyOn(entitlements, "getEntitlement")
      .mockResolvedValue({ ent: freshEntitlement, healed: false });

    const response = await deliver("?scope=dca");

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({
      ent: freshEntitlement,
      healed: false,
    });
    expect(getEntitlement).toHaveBeenCalledWith(
      "user_1",
      { ents: { dca: freshEntitlement } },
      "dca",
    );
  });

  it("returns the full entitlements map when no scope is requested", async () => {
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user_1",
      sessionClaims: { ents: { dca: freshEntitlement } },
    });
    const getEntitlements = vi
      .spyOn(entitlements, "getEntitlements")
      .mockResolvedValue({
        ents: { dca: freshEntitlement },
        healed: false,
      });

    const response = await deliver();

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({
      ents: { dca: freshEntitlement },
      healed: false,
    });
    expect(getEntitlements).toHaveBeenCalledWith("user_1", {
      ents: { dca: freshEntitlement },
    });
  });

  it("returns healed scoped entitlement data", async () => {
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user_1",
      sessionClaims: {},
    });
    vi.spyOn(entitlements, "getEntitlement").mockResolvedValue({
      ent: freshEntitlement,
      healed: true,
    });

    const response = await deliver("?scope=dca");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ent: freshEntitlement,
      healed: true,
    });
  });

  it("returns healed full entitlements map data", async () => {
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user_1",
      sessionClaims: {},
    });
    vi.spyOn(entitlements, "getEntitlements").mockResolvedValue({
      ents: { dca: freshEntitlement },
      healed: true,
    });

    const response = await deliver();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ents: { dca: freshEntitlement },
      healed: true,
    });
  });
});
