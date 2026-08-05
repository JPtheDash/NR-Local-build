"use client";

import { useUser } from "@clerk/nextjs";
import { useEffect, useRef } from "react";

import { aliasIdentity } from "@/lib/analytics/adapters/rudderstack";
import {
  clearAnonymousIdCookie,
  readAnonymousIdCookie,
} from "@/lib/auth/anonymous-id";

/**
 * Once a visitor signs in, aliases their anonymous-id events to the Clerk user so
 * RudderStack merges the two profiles, then drops the now-stitched cookie. Runs on
 * the client after analytics is configured — the work the proxy used to relay
 * server-side, moved here now that the cookie and the SDK are both client-readable.
 */
export function IdentityMerge() {
  const { isSignedIn, user } = useUser();
  const mergedIdRef = useRef<string>(undefined);

  useEffect(() => {
    if (!isSignedIn || !user) {
      return;
    }
    const anonymousId = readAnonymousIdCookie();
    if (
      !anonymousId ||
      anonymousId === user.id ||
      mergedIdRef.current === user.id
    ) {
      return;
    }
    mergedIdRef.current = user.id;
    void aliasIdentity(user.id, anonymousId)
      .then((aliased) => (aliased ? clearAnonymousIdCookie() : undefined))
      .catch(() => {
        // Best-effort: a failed merge must never surface into the UI.
      });
  }, [isSignedIn, user]);

  return null;
}
