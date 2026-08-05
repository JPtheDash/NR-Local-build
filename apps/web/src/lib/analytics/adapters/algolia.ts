import { env } from "@/env";
import type { TrackingEventType } from "@/lib/analytics/taxonomy";
import { readAnonymousIdCookie } from "@/lib/auth/anonymous-id";

import type { LaneAdapter } from "./types";

const INSIGHTS_URL = "https://insights.algolia.io/1/events";

const appId = env.NEXT_PUBLIC_ALGOLIA_APP_ID;
const apiKey = env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY;

// Which routed events become Insights events, and as what. Follow/subscribe
// conversions are emitted server-side (via RudderStack), never here.
const INSIGHTS_EVENT_TYPES: Partial<
  Record<TrackingEventType, "view" | "click">
> = {
  article_viewed: "view",
};

/**
 * Client-direct Algolia Insights. Tokens follow Algolia's stitching model:
 * `userToken` is the anon cookie id ALWAYS (Personalization keys on userToken
 * only), with `authenticatedUserToken` = the Clerk id sent alongside when
 * signed in — never swap the anon id out of userToken on sign-in. After an
 * identity merge clears the cookie, the Clerk id becomes the userToken.
 */
export function createAlgoliaAdapter(): LaneAdapter {
  return {
    lane: "algolia",
    isConfigured: () => Boolean(appId && apiKey),
    deliver(payload, identity, options) {
      if (typeof window === "undefined" || !appId || !apiKey) {
        return;
      }
      const eventType = INSIGHTS_EVENT_TYPES[payload.type];
      const { articleId } = payload.properties;
      if (typeof articleId !== "string" || !articleId || eventType == null) {
        return;
      }

      const anonymousId = readAnonymousIdCookie();
      const userToken =
        anonymousId ?? (identity.isAuthenticated ? identity.id : undefined);
      if (userToken == null) {
        return;
      }

      const event = {
        eventType,
        eventName: payload.name,
        index: `${env.NEXT_PUBLIC_SANITY_DATASET}_articles`,
        userToken,
        ...(identity.isAuthenticated
          ? { authenticatedUserToken: identity.id }
          : {}),
        objectIDs: [articleId],
      };

      void fetch(INSIGHTS_URL, {
        method: "POST",
        headers: {
          "X-Algolia-Application-Id": appId,
          "X-Algolia-API-Key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ events: [event] }),
        // Unload-safe for exit events, mirroring the other lanes.
        keepalive: options.beacon === true,
      }).catch(() => {
        // Best-effort personalization signal; never surface delivery errors.
      });
    },
  };
}
