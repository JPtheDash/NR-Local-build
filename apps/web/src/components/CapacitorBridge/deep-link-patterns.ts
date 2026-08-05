/**
 * Kept in sync by hand with national-review-mobile's src/deep-links.ts reference
 * implementation so both repos agree on the same path shapes without one repo
 * having to read the other's router.
 */
export const DEEP_LINK_PATTERNS = {
  article: /^\/article\/[^/]+\/?$/,
  home: /^\/?$/,
} as const;

export function resolveDeepLinkPath(url: string): string {
  const { pathname } = new URL(url);
  // Only ever return a path shape this app actually recognizes. Without this,
  // a URL like https://www.nationalreview.com//evil.example/path resolves to
  // the pathname //evil.example/path, which Next.js's router interprets as
  // protocol-relative and hard-navigates to evil.example — an open redirect.
  // Both Universal Link taps and push notification taps resolve through this
  // function, and both draw the URL from data this app doesn't fully
  // control (a tapped link, a push payload), so it can't be trusted as-is.
  const isKnownPath = Object.values(DEEP_LINK_PATTERNS).some((pattern) =>
    pattern.test(pathname),
  );
  return isKnownPath ? pathname : "/";
}
