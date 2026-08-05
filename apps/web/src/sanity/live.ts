import type { QueryParams } from "next-sanity";
import type { LivePerspective } from "next-sanity/live";
import { defineLive, resolvePerspectiveFromCookies } from "next-sanity/live";
import { cookies, draftMode } from "next/headers";

import { client } from "./client";
import { getToken } from "./token";

const token = getToken();

export const { sanityFetch, SanityLive } = defineLive({
  client: client.withConfig({ token }),
  serverToken: token,
  browserToken: token,
  strict: true,
});

export type RequestFetchOptions = Readonly<{
  perspective: LivePerspective;
  stega: boolean;
}>;

/**
 * Resolves the `perspective` and `stega` options for `sanityFetch` from the
 * current request. MUST be called outside any `"use cache"` boundary, since it
 * reads `draftMode()` and `cookies()`.
 */
export async function getRequestFetchOptions(): Promise<RequestFetchOptions> {
  const { isEnabled: isDraftMode } = await draftMode();
  if (!isDraftMode) {
    return { perspective: "published", stega: false };
  }

  const perspective = await resolvePerspectiveFromCookies({
    cookies: await cookies(),
  });
  return { perspective: perspective ?? "drafts", stega: true };
}

/**
 * For use within `generateMetadata`, `generateViewport`, `generateSitemaps`,
 * `generateImageMetadata`, and file-based metadata routes (`sitemap.ts`,
 * `robots.ts`, `opengraph-image.tsx`, `icon.tsx`, etc.). `stega` is never
 * wanted in these contexts, but `perspective` must be resolved via
 * `getRequestFetchOptions()` so Presentation Tool's content-release previewing
 * is reflected in `<title>` and friends.
 */
export async function sanityFetchMetadata<const QueryString extends string>({
  query,
  params = {},
  perspective,
}: Readonly<{
  query: QueryString;
  params?: QueryParams;
  perspective: LivePerspective;
}>) {
  "use cache: remote";
  const { data } = await sanityFetch({
    query,
    params,
    perspective,
    stega: false,
  });
  return { data };
}
