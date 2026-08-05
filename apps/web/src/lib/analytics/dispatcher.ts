import type { LaneAdapter, TrackPayload } from "@/lib/analytics/adapters/types";

import type { ConsentGate } from "./consent-gate";
import type { Lane } from "./lanes";
import type { EventRoute } from "./registry";
import { ROUTING } from "./registry";
import type { TrackingEvent, TrackingIdentity } from "./taxonomy";
import { EVENT_NAMES } from "./taxonomy";

export type TrackOptions = {
  beacon?: boolean;
};

export type Track = (event: TrackingEvent, options?: TrackOptions) => void;

export type DispatcherConfig = {
  identity: TrackingIdentity;
  consentGate: ConsentGate;
  adapters: Partial<Record<Lane, LaneAdapter>>;
};

function defaultPayload(event: TrackingEvent): TrackPayload {
  return {
    type: event.type,
    name: EVENT_NAMES[event.type],
    properties: event.properties,
  };
}

/**
 * The one entry point components reach through `useTracking()`. Routing is pure
 * data, so flipping on a real consent provider or rerouting a destination needs
 * no change here.
 */
export function createDispatcher({
  identity,
  consentGate,
  adapters,
}: DispatcherConfig): Track {
  const deliverToLane = (
    lane: Lane,
    event: TrackingEvent,
    route: EventRoute,
    options: TrackOptions,
  ) => {
    if (!consentGate(lane)) {
      return;
    }
    const adapter = adapters[lane];
    if (!adapter?.isConfigured()) {
      return;
    }
    const transform = route.transforms?.[lane];
    const payload = transform
      ? transform(event, identity)
      : defaultPayload(event);
    adapter.deliver(payload, identity, options);
  };

  return (event, options = {}) => {
    const route = ROUTING[event.type];
    for (const lane of route.lanes) {
      deliverToLane(lane, event, route, options);
    }
  };
}
