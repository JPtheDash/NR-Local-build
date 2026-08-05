/**
 * apps/cdp/src/event-mirror-filter.ts
 *
 * RudderStack user transformation, attached to the "NRI Events Mirror" webhook destination.
 * The mirror endpoint (/api/internal/event-mirror in nri-events) only consumes track events
 * ('Event Changed' / 'Event Registration'); it has no handling for identify, page, group,
 * etc. An identify carries no `event` name and no `properties.eventId`, so it slips past the
 * endpoint's name-based ignore guard and 400s with "Missing eventId".
 *
 * This transform fixes that on the CDP side (no nri-events change): it KEEPS only
 * track events, passing them through UNCHANGED so the endpoint's own event-name filtering
 * still applies, and DROPS every other event type (returning undefined). The source fans all
 * event types out to this destination, so the filter must live here.
 */
interface RudderEvent {
  type?: string;
}

export function transformEvent(event: RudderEvent): unknown {
  // Mirror only handles track events; drop identify / page / group / alias / screen.
  if (event.type !== "track") {
    return undefined;
  }
  return event;
}
