"use client";

import { useUser } from "@clerk/nextjs";
import { useEffect, useRef } from "react";
import aa from "search-insights";
import type { InsightsClient } from "search-insights";

import { env } from "@/env";
import {
  ANONYMOUS_ID_FALLBACK,
  readAnonymousIdCookie,
} from "@/lib/auth/anonymous-id";

const insightsConfigured = Boolean(
  env.NEXT_PUBLIC_ALGOLIA_APP_ID && env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY,
);

/**
 * Boots Algolia Insights for an Algolia-backed list view and returns the client
 * to hand to `ContentListing`, or undefined when Algolia isn't configured.
 *
 * userToken is always the anon cookie id (never swapped for the Clerk id on
 * sign-in); authenticatedUserToken rides alongside once signed in. Mirrors the
 * stitching rule in lib/analytics/adapters/algolia.ts.
 */
export function useAlgoliaInsights(): InsightsClient | undefined {
  const { isSignedIn, user } = useUser();
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!insightsConfigured || initializedRef.current) {
      return;
    }
    aa("init", {
      appId: env.NEXT_PUBLIC_ALGOLIA_APP_ID,
      apiKey: env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY,
      useCookie: false,
      userToken: readAnonymousIdCookie() ?? ANONYMOUS_ID_FALLBACK,
    });
    initializedRef.current = true;
  }, []);

  useEffect(() => {
    if (isSignedIn && user && initializedRef.current) {
      aa("setAuthenticatedUserToken", user.id);
    }
  }, [isSignedIn, user]);

  return insightsConfigured ? aa : undefined;
}
