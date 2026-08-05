import type { ApiObject, RudderAnalytics } from "@rudderstack/analytics-js";

import { env } from "@/env";
import type { TrackingIdentity } from "@/lib/analytics/taxonomy";

import type { LaneAdapter, TrackPayload } from "./types";

const dataPlaneUrl = env.NEXT_PUBLIC_RUDDERSTACK_DATA_PLANE_URL;
const writeKey = env.NEXT_PUBLIC_RUDDERSTACK_WRITE_KEY;

// The SDK is loaded on first use so it stays out of the initial bundle.
let analyticsPromise: Promise<RudderAnalytics> | undefined;
let currentAnonymousId: string | undefined;

function loadAnalytics(): Promise<RudderAnalytics> | undefined {
  if (!dataPlaneUrl || !writeKey) {
    return undefined;
  }
  const key = writeKey;
  const url = dataPlaneUrl;
  analyticsPromise ??= import("@rudderstack/analytics-js").then(
    ({ RudderAnalytics }) => {
      const analytics = new RudderAnalytics();
      // useBeacon routes events through navigator.sendBeacon so exit events survive unload.
      analytics.load(key, url, { useBeacon: true });
      return analytics;
    },
  );
  return analyticsPromise;
}

async function send(
  payload: TrackPayload,
  identity: TrackingIdentity,
): Promise<void> {
  const analytics = await loadAnalytics();
  if (!analytics) {
    return;
  }
  if (currentAnonymousId !== identity.id) {
    // The canonical id is set as the anonymous id; anon→known stitching runs in <IdentityMerge>.
    currentAnonymousId = identity.id;
    analytics.setAnonymousId(identity.id);
  }
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- RudderStack's ApiObject is stricter than our vendor-neutral Record<string, unknown> payload shape
  analytics.track(payload.name, payload.properties as ApiObject);
}

/**
 * Stitches an anonymous visitor's events to their known user once they sign in.
 * RudderStack merges the two profiles downstream (alias → MergeUsers in Recombee).
 * Returns whether the alias was delivered, so callers can keep the anonymous-id
 * cookie when RudderStack is not configured.
 */
export async function aliasIdentity(
  userId: string,
  previousId: string,
): Promise<boolean> {
  const analytics = await loadAnalytics();
  if (!analytics) {
    return false;
  }
  analytics.alias(userId, previousId);
  return true;
}

/**
 * Client-direct cloud mode via the RudderStack SDK with the Beacon transport.
 * RudderStack fans out to the warehouse / Customer.io / Algolia server-side.
 */
export function createRudderStackAdapter(): LaneAdapter {
  return {
    lane: "rudderstack",
    isConfigured: () => Boolean(dataPlaneUrl && writeKey),
    deliver(payload, identity) {
      void send(payload, identity).catch(() => {
        // Best-effort: analytics delivery must never surface into the UI.
      });
    },
  };
}
