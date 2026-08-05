import { sendGTMEvent } from "@next/third-parties/google";

import { env } from "@/env";
import { GA4_EVENT_NAMES } from "@/lib/analytics/taxonomy";

import type { LaneAdapter } from "./types";

type GtagFunction = (...args: [string, ...unknown[]]) => void;
type GtmConsentState = "granted" | "denied";

declare global {
  interface Window {
    gtag?: GtagFunction;
  }
}

const containerId = env.NEXT_PUBLIC_GTM_CONTAINER_ID;

/** Drives Google Consent Mode v2 through GTM. */
export function updateGtmConsent(granted: boolean): void {
  if (typeof window === "undefined" || !window.gtag) {
    return;
  }
  const value: GtmConsentState = granted ? "granted" : "denied";
  window.gtag("consent", "update", {
    ad_storage: value,
    analytics_storage: value,
    ad_user_data: value,
    ad_personalization: value,
  });
}

/** Client-direct via GTM dataLayer — Google events never transit the CDP. */
export function createGtmAdapter(): LaneAdapter {
  return {
    lane: "gtm",
    isConfigured: () => Boolean(containerId),
    deliver(payload) {
      if (typeof window === "undefined") {
        return;
      }
      sendGTMEvent({
        event: GA4_EVENT_NAMES[payload.type],
        ...payload.properties,
      });
    },
  };
}
