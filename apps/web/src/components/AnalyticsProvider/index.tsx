"use client";

import { useUser } from "@clerk/nextjs";
import { useMemo, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

import { env } from "@/env";
import type { LaneAdapter } from "@/lib/analytics/adapters/types";
import { createAlgoliaAdapter } from "@/lib/analytics/adapters/algolia";
import { createGtmAdapter } from "@/lib/analytics/adapters/gtm";
import { createRecombeeAdapter } from "@/lib/analytics/adapters/recombee";
import { createRudderStackAdapter } from "@/lib/analytics/adapters/rudderstack";
import { ALLOW_ALL_GATE } from "@/lib/analytics/consent-gate";
import type { ConsentGate } from "@/lib/analytics/consent-gate";
import { createDispatcher } from "@/lib/analytics/dispatcher";
import type { Lane } from "@/lib/analytics/lanes";
import type { TrackingIdentity } from "@/lib/analytics/taxonomy";
import {
  ANONYMOUS_ID_FALLBACK,
  readAnonymousIdCookie,
} from "@/lib/auth/anonymous-id";

import { GoogleTagManagerScript } from "./GoogleTagManagerScript";
import { IdentityMerge } from "./IdentityMerge";
import { TrackingContext } from "./tracking-context";

const containerId = env.NEXT_PUBLIC_GTM_CONTAINER_ID;

// The cookie is set once per visitor and never changes within a session, so there
// is nothing to subscribe to; identity changes for signed-in users come via Clerk.
const noop = () => {};
const subscribeToNothing = () => noop;

const getAnonymousIdFallback = () => ANONYMOUS_ID_FALLBACK;

function readAnonymousId(): string {
  return readAnonymousIdCookie() ?? ANONYMOUS_ID_FALLBACK;
}

type AnalyticsProviderProps = Readonly<{
  /** Filled by a future consent provider; defaults to allowing every lane. */
  consentGate?: ConsentGate;
  children: ReactNode;
}>;

export function AnalyticsProvider({
  consentGate = ALLOW_ALL_GATE,
  children,
}: AnalyticsProviderProps) {
  const { isSignedIn, user } = useUser();

  // The cookie is client-only (absent during prerender), so resolve it here to
  // keep the layout fully static with no server-side identity hand-off.
  const anonymousId = useSyncExternalStore(
    subscribeToNothing,
    readAnonymousId,
    getAnonymousIdFallback,
  );

  const identity = useMemo<TrackingIdentity>(
    () =>
      isSignedIn && user
        ? { id: user.id, isAuthenticated: true }
        : { id: anonymousId, isAuthenticated: false },
    [isSignedIn, user, anonymousId],
  );

  const track = useMemo(() => {
    const adapters: Partial<Record<Lane, LaneAdapter>> = {
      rudderstack: createRudderStackAdapter(),
      gtm: createGtmAdapter(),
      recombee: createRecombeeAdapter(),
      algolia: createAlgoliaAdapter(),
    };
    return createDispatcher({
      identity,
      consentGate,
      adapters,
    });
  }, [identity, consentGate]);

  return (
    <TrackingContext value={track}>
      {containerId && <GoogleTagManagerScript containerId={containerId} />}
      <IdentityMerge />
      {children}
    </TrackingContext>
  );
}
