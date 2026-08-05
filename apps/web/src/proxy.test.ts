import { NextRequest } from "next/server";
import type { NextFetchEvent, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ANONYMOUS_ID_COOKIE } from "@/lib/auth/anonymous-id";
import type * as Entitlements from "@/lib/entitlements";

type MockAuthResult = {
  userId: string | null;
  sessionClaims?: unknown;
};

const mockAuth = vi.hoisted(() =>
  vi.fn((): Promise<MockAuthResult> => Promise.resolve({ userId: null })),
);

const mockRenewLease = vi.hoisted(() => vi.fn());

// Run the proxy's own logic without Clerk: clerkMiddleware just invokes the
// handler with a stub auth and forwards the request.
vi.mock("@clerk/nextjs/server", () => ({
  clerkMiddleware:
    (
      handler: (
        auth: typeof mockAuth,
        request: NextRequest,
        event: NextFetchEvent,
      ) => unknown,
    ) =>
    (request: NextRequest, event: NextFetchEvent) =>
      handler(mockAuth, request, event),
}));

vi.mock("@/lib/entitlements", async (importOriginal) => {
  const actual = await importOriginal<typeof Entitlements>();
  return {
    ...actual,
    renewLease: mockRenewLease,
  };
});

import { config, proxy } from "./proxy";

const waitUntilCalls: Promise<unknown>[] = [];
const event = {
  waitUntil: (promise: Promise<unknown>) => {
    waitUntilCalls.push(promise);
  },
} as unknown as NextFetchEvent;

const rewriteTarget = (response: NextResponse): string | null =>
  response.headers.get("x-middleware-rewrite");

describe("proxy", () => {
  beforeEach(() => {
    mockAuth.mockReset();
    mockAuth.mockResolvedValue({ userId: null });
    mockRenewLease.mockReset();
    waitUntilCalls.length = 0;
  });

  it("exports a config with a matcher", () => {
    expect(Array.isArray(config.matcher)).toBe(true);
    expect(config.matcher.length).toBeGreaterThan(0);
  });

  it("sets a persistent anonymous-id cookie when the request has none", async () => {
    const response = (await proxy(
      new NextRequest("https://example.com/"),
      event,
    )) as NextResponse;

    const cookie = response.cookies.get(ANONYMOUS_ID_COOKIE);
    expect(cookie?.value).toMatch(/[0-9a-f-]{36}/);
    expect(cookie?.httpOnly).toBe(false);
    expect(cookie?.sameSite).toBe("lax");
  });

  it("leaves an existing anonymous-id cookie untouched", async () => {
    const request = new NextRequest("https://example.com/", {
      headers: { cookie: `${ANONYMOUS_ID_COOKIE}=existing-id` },
    });

    const response = (await proxy(request, event)) as NextResponse;

    expect(response.cookies.get(ANONYMOUS_ID_COOKIE)).toBeUndefined();
  });

  it("leaves a signed-in request without an anonymous-id cookie untouched", async () => {
    mockAuth.mockResolvedValue({ userId: "user-123" });

    const response = (await proxy(
      new NextRequest("https://example.com/"),
      event,
    )) as NextResponse;

    expect(response.cookies.get(ANONYMOUS_ID_COOKIE)).toBeUndefined();
  });

  it("leaves a signed-in user's anonymous-id cookie in place for the client to merge", async () => {
    mockAuth.mockResolvedValue({ userId: "user-123" });
    const request = new NextRequest("https://example.com/", {
      headers: { cookie: `${ANONYMOUS_ID_COOKIE}=anon-123` },
    });

    const response = (await proxy(request, event)) as NextResponse;

    expect(response.headers.get("set-cookie")).toBeNull();
  });

  describe("gated-path rewriting", () => {
    // eslint-disable-next-line sonarjs/parameterized-tests -- team convention is explicit, un-DRY tests (see team-rules.md); each case is a distinct path-shape rule worth reading standalone
    it("does not rewrite a one-segment path", async () => {
      const response = (await proxy(
        new NextRequest("https://example.com/subscribe"),
        event,
      )) as NextResponse;

      expect(rewriteTarget(response)).toBeNull();
    });

    it("does not rewrite a two-segment path whose first segment is reserved", async () => {
      const response = (await proxy(
        new NextRequest("https://example.com/magazine/2024"),
        event,
      )) as NextResponse;

      expect(rewriteTarget(response)).toBeNull();
    });

    it("does not rewrite the feed's /me tab routes", async () => {
      const response = (await proxy(
        new NextRequest("https://example.com/me/latest"),
        event,
      )) as NextResponse;

      expect(rewriteTarget(response)).toBeNull();
    });

    it("does not rewrite the checkout route group's URL", async () => {
      const response = (await proxy(
        new NextRequest("https://example.com/checkout/next"),
        event,
      )) as NextResponse;

      expect(rewriteTarget(response)).toBeNull();
    });

    it("rewrites a generic /[section]/[slug] path to the none variant for an anonymous visitor", async () => {
      const response = (await proxy(
        new NextRequest("https://example.com/culture/some-article"),
        event,
      )) as NextResponse;

      expect(rewriteTarget(response)).toBe(
        "https://example.com/paywall/none/culture/some-article",
      );
    });

    it("rewrites a /podcasts/[series]/[slug] path", async () => {
      const response = (await proxy(
        new NextRequest(
          "https://example.com/podcasts/the-editors/some-episode",
        ),
        event,
      )) as NextResponse;

      expect(rewriteTarget(response)).toBe(
        "https://example.com/paywall/none/podcasts/the-editors/some-episode",
      );
    });

    it("rewrites a /videos/[slug] path (not the generic two-segment bucket)", async () => {
      const response = (await proxy(
        new NextRequest("https://example.com/videos/some-video"),
        event,
      )) as NextResponse;

      expect(rewriteTarget(response)).toBe(
        "https://example.com/paywall/none/videos/some-video",
      );
    });

    it("preserves the query string across the rewrite", async () => {
      const response = (await proxy(
        new NextRequest(
          "https://example.com/culture/some-article?bypass_key=abc123",
        ),
        event,
      )) as NextResponse;

      expect(rewriteTarget(response)).toBe(
        "https://example.com/paywall/none/culture/some-article?bypass_key=abc123",
      );
    });

    it("strips and re-derives a spoofed /paywall/ URL from an anonymous visitor", async () => {
      const response = (await proxy(
        new NextRequest("https://example.com/paywall/dca/culture/some-article"),
        event,
      )) as NextResponse;

      expect(rewriteTarget(response)).toBe(
        "https://example.com/paywall/none/culture/some-article",
      );
    });

    it("rewrites with the visitor's real entitlement code set when the lease is fresh", async () => {
      const now = Math.floor(Date.now() / 1000);
      mockAuth.mockResolvedValue({
        userId: "user-123",
        sessionClaims: {
          ents: { dca: { status: "granted", exp: now + 3600 } },
          syncedAt: now,
        },
      });

      const response = (await proxy(
        new NextRequest("https://example.com/culture/some-article"),
        event,
      )) as NextResponse;

      expect(rewriteTarget(response)).toBe(
        "https://example.com/paywall/dca/culture/some-article",
      );
      expect(mockRenewLease).not.toHaveBeenCalled();
    });

    it("routes on the current claim and fires a background renewal in the renewal window", async () => {
      const now = Math.floor(Date.now() / 1000);
      // syncedAt 7.5h ago: inside the 1h renewal window before an 8h lease expires.
      const syncedAt = now - 7.5 * 3600;
      mockAuth.mockResolvedValue({
        userId: "user-123",
        sessionClaims: {
          ents: { dca: { status: "granted", exp: syncedAt + 8 * 3600 } },
          syncedAt,
        },
      });
      mockRenewLease.mockResolvedValue({ ents: {}, syncedAt: now });

      const response = (await proxy(
        new NextRequest("https://example.com/culture/some-article"),
        event,
      )) as NextResponse;

      expect(rewriteTarget(response)).toBe(
        "https://example.com/paywall/dca/culture/some-article",
      );
      expect(mockRenewLease).toHaveBeenCalledWith("user-123");
      await Promise.all(waitUntilCalls);
    });

    it("heals synchronously and routes on the fresh result when the lease has expired", async () => {
      const now = Math.floor(Date.now() / 1000);
      const syncedAt = now - 9 * 3600; // past the 8h lease
      mockAuth.mockResolvedValue({
        userId: "user-123",
        sessionClaims: {
          ents: { dca: { status: "granted", exp: syncedAt + 8 * 3600 } },
          syncedAt,
        },
      });
      mockRenewLease.mockResolvedValue({
        ents: { dca: { status: "granted", exp: now + 8 * 3600 } },
        syncedAt: now,
      });

      const response = (await proxy(
        new NextRequest("https://example.com/culture/some-article"),
        event,
      )) as NextResponse;

      expect(mockRenewLease).toHaveBeenCalledWith("user-123");
      expect(rewriteTarget(response)).toBe(
        "https://example.com/paywall/dca/culture/some-article",
      );
      expect(waitUntilCalls).toHaveLength(0);
    });

    it("falls back to the last-known claim without throwing when the synchronous heal errors", async () => {
      const now = Math.floor(Date.now() / 1000);
      const syncedAt = now - 9 * 3600;
      mockAuth.mockResolvedValue({
        userId: "user-123",
        sessionClaims: {
          ents: { dca: { status: "granted", exp: syncedAt + 8 * 3600 } },
          syncedAt,
        },
      });
      mockRenewLease.mockRejectedValue(new Error("Recurly unavailable"));

      const response = (await proxy(
        new NextRequest("https://example.com/culture/some-article"),
        event,
      )) as NextResponse;

      // The cached claim's own exp (syncedAt + 8h) is already in the past by
      // construction here too, so this proves the error path degrades to
      // "none" instead of throwing/hanging — not that a stale grant survives.
      expect(rewriteTarget(response)).toBe(
        "https://example.com/paywall/none/culture/some-article",
      );
    });

    it("defaults to none for an authenticated user with no lease at all", async () => {
      mockAuth.mockResolvedValue({
        userId: "user-123",
        sessionClaims: {},
      });
      mockRenewLease.mockResolvedValue({
        ents: {},
        syncedAt: Math.floor(Date.now() / 1000),
      });

      const response = (await proxy(
        new NextRequest("https://example.com/culture/some-article"),
        event,
      )) as NextResponse;

      expect(mockRenewLease).toHaveBeenCalledWith("user-123");
      expect(rewriteTarget(response)).toBe(
        "https://example.com/paywall/none/culture/some-article",
      );
    });
  });
});
