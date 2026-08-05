/**
 * apps/cdp/src/event-changed-to-sanity.ts
 *
 * RudderStack user transformation, attached to the "Sanity" webhook destination.
 * Keeps only 'Event Changed' events and reshapes them into a Sanity mutate-API body
 * ({ mutations: [...] }). The webhook destination then POSTs that body to Sanity's mutate
 * endpoint (URL + Authorization header configured on the destination in Terraform).
 *
 * Returning undefined drops the event (so registration events, which also reach this
 * destination, are filtered out here).
 *
 * NOTE: on delete this hard-deletes the published Sanity doc. Might be worthwhile converting to a draft in the future.
 */
import { mapEventToSanity, sanityEventId } from "./lib/mapEventToSanity";

interface EventChangedProps {
  eventId: string;
  operation: "upsert" | "delete";
  event?: Record<string, unknown>;
  options?: Record<string, unknown>[];
  fields?: Record<string, unknown>[];
  landing?: Record<string, unknown>[];
  attachments?: Record<string, unknown>[];
}

interface RudderEvent {
  event?: string;
  properties?: EventChangedProps;
}

export function transformEvent(event: RudderEvent): unknown {
  if (event.event !== "Event Changed") {
    return undefined;
  }
  const p = event.properties;
  if (!p?.eventId) {
    return undefined;
  }

  if (p.operation === "delete") {
    return { mutations: [{ delete: { id: sanityEventId(p.eventId) } }] };
  }
  if (!p.event) {
    return undefined;
  }

  const doc = mapEventToSanity({
    event: p.event,
    options: p.options ?? [],
    fields: p.fields ?? [],
    landing: p.landing ?? [],
    attachments: p.attachments ?? [],
  });

  return { mutations: [{ createOrReplace: doc }] };
}
