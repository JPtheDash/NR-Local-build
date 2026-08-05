import type { Lane } from "@/lib/analytics/lanes";
import type {
  TrackingEventType,
  TrackingIdentity,
} from "@/lib/analytics/taxonomy";

/** Vendor-neutral shape a transform produces; each adapter reshapes it for its SDK. */
export type TrackPayload = {
  type: TrackingEventType;
  name: string;
  properties: Record<string, unknown>;
};

export type DeliverOptions = {
  /** Use an unload-safe transport (keepalive/sendBeacon) for exit events. */
  beacon?: boolean;
};

export type LaneAdapter = {
  lane: Lane;
  isConfigured: () => boolean;
  deliver: (
    payload: TrackPayload,
    identity: TrackingIdentity,
    options: DeliverOptions,
  ) => void;
};
