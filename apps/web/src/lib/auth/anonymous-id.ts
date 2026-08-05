/** Name of the first-party cookie holding a stable anonymous visitor id. */
export const ANONYMOUS_ID_COOKIE = "nr_anonymous_id";

/**
 * Sent to Recombee on the rare first request, before the freshly set cookie
 * round-trips. Recombee returns non-personalized picks for it — the right
 * result for a visitor with no interaction history anyway.
 */
export const ANONYMOUS_ID_FALLBACK = "homepage-anonymous";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export const anonymousIdCookieOptions = {
  // Readable by first-party JS so <AnalyticsProvider> can resolve identity on the
  // client; it is a non-sensitive tracking id, already sent to the analytics SDKs.
  httpOnly: false,
  // Only sent over HTTPS in production; left off locally so http://localhost works.
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: ONE_YEAR_SECONDS,
} as const;

/** Reads the anonymous-id cookie in the browser, or undefined when none is set. */
export function readAnonymousIdCookie(): string | undefined {
  const entry = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${ANONYMOUS_ID_COOKIE}=`));
  return entry
    ? decodeURIComponent(entry.slice(ANONYMOUS_ID_COOKIE.length + 1))
    : undefined;
}

/** Drops the anonymous-id cookie once its events have been stitched to a known user. */
export function clearAnonymousIdCookie(): Promise<void> {
  // Older browsers lack the cookieStore API; the merge is best-effort, so skip quietly.
  if (typeof cookieStore === "undefined") {
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    // eslint-disable-next-line unicorn/no-document-cookie -- cookieStore is the preferred API but unavailable here
    document.cookie = `${ANONYMOUS_ID_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
    return Promise.resolve();
  }
  return cookieStore.delete({ name: ANONYMOUS_ID_COOKIE, path: "/" });
}
