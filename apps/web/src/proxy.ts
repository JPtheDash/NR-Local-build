import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { NextFetchEvent, NextRequest } from "next/server";

import {
  ANONYMOUS_ID_COOKIE,
  anonymousIdCookieOptions,
} from "@/lib/auth/anonymous-id";
import {
  getLeaseFreshness,
  normalizeEntitlementCodeSet,
  parseEntitlementSessionClaims,
  renewLease,
} from "@/lib/entitlements";

// First path segments that are never CMS article sections — a two-segment
// path whose first segment is one of these is NOT treated as
// /[section]/[slug] and never enters the gated rewrite. Keep this in sync
// with the top-level route folders under apps/web/src/app: any future
// two-segment route that is not an article must be added here, or it will
// silently enter the gated flow.
const RESERVED_FIRST_SEGMENTS = new Set([
  "account",
  "magazine",
  "podcasts",
  "videos",
  "authors",
  "topics",
  "tags",
  "subscribe",
  "checkout",
  "paywall",
  "article",
  "me",
  "frequently-asked-questions",
  "pdf-bundle",
  "studio",
  "api",
  "logout",
  "offline",
  "serwist",
  "sign-in",
  "sign-up",
  "welcome",
]);

function isGatedPath(pathname: string): boolean {
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 2 && segments[0] === "videos") {
    return true;
  }

  if (segments.length === 3 && segments[0] === "podcasts") {
    return true;
  }

  return segments.length === 2 && !RESERVED_FIRST_SEGMENTS.has(segments[0]);
}

// Requests to the internal /paywall/ tree are never trusted as-is — strip the
// prefix and re-derive the rewrite fresh from the visitor's real session, so
// a guessable /paywall/dca/... URL only ever grants what the session
// actually entitles.
function stripPaywallPrefix(pathname: string): string {
  if (!pathname.startsWith("/paywall/")) {
    return pathname;
  }

  const rest = pathname.slice("/paywall/".length);
  const slashIndex = rest.indexOf("/");
  return slashIndex === -1 ? "/" : rest.slice(slashIndex);
}

async function resolveEntitlementCodeSet(
  userId: string | null,
  sessionClaims: unknown,
  event: NextFetchEvent,
): Promise<string> {
  if (userId == null) {
    return "none";
  }

  const now = Math.floor(Date.now() / 1000);
  const claims = parseEntitlementSessionClaims(sessionClaims);
  const freshness = getLeaseFreshness(claims.syncedAt, now);

  if (freshness === "fresh") {
    return normalizeEntitlementCodeSet(claims.ents, now);
  }

  if (freshness === "renew") {
    // Non-blocking: route from the still-valid claim, refresh in the
    // background so the next token refresh carries the renewed lease.
    event.waitUntil(renewLease(userId).catch(() => {}));
    return normalizeEntitlementCodeSet(claims.ents, now);
  }

  // Expired (or never synced) — heal synchronously so this request routes on
  // fresh truth. A Recurly outage falls back to the last-known claim rather
  // than locking out a paying subscriber; only "no claim at all" defaults to
  // "none".
  try {
    const lease = await renewLease(userId);
    return normalizeEntitlementCodeSet(lease.ents, now);
  } catch {
    return normalizeEntitlementCodeSet(claims.ents, now);
  }
}

function copyCookies(from: NextResponse, to: NextResponse): void {
  for (const cookie of from.cookies.getAll()) {
    to.cookies.set(cookie);
  }
}

const clerkProxy = clerkMiddleware(async (auth, request, event) => {
  const response = NextResponse.next();
  const { userId, sessionClaims } = await auth();
  const hasAnonymousIdCookie = request.cookies.has(ANONYMOUS_ID_COOKIE);
  if (!hasAnonymousIdCookie && !userId) {
    response.cookies.set(
      ANONYMOUS_ID_COOKIE,
      crypto.randomUUID(),
      anonymousIdCookieOptions,
    );
  }

  const effectivePathname = stripPaywallPrefix(request.nextUrl.pathname);
  if (!isGatedPath(effectivePathname)) {
    return response;
  }

  const codeSet = await resolveEntitlementCodeSet(userId, sessionClaims, event);
  const rewrittenUrl = new URL(
    `/paywall/${codeSet}${effectivePathname}`,
    request.url,
  );
  rewrittenUrl.search = request.nextUrl.search;

  const rewritten = NextResponse.rewrite(rewrittenUrl);
  copyCookies(response, rewritten);
  return rewritten;
});

export function proxy(request: NextRequest, event: NextFetchEvent) {
  return clerkProxy(request, event);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
