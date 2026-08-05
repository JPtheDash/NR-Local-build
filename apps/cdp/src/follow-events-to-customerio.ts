/**
 * apps/cdp/src/follow-events-to-customerio.ts
 *
 * RudderStack user transformation, attached to the "Customer.io Events"
 * destination. The JS source fans every web/server event out to this
 * destination; only the follows-system events belong in Customer.io activity
 * history (they can trigger campaigns — a stray event is a stray email), so
 * this KEEPS only 'Follow Changed' and 'Newsletter Subscription Changed'
 * track events and DROPS everything else.
 *
 * Customer.io persons are keyed by email in this workspace. Newsletter events
 * carry the address in properties.email, so the transform re-addresses the
 * event to it (userId is the Clerk id, which is a person *attribute*, never
 * the identifier). Follow events carry no email; they keep the Clerk id and
 * rely on workspace-side reconciliation — finalize when the Cio workspace
 * campaign configuration lands (plan §16.5/§16.6).
 */
const FOLLOW_EVENT_NAMES = new Set([
  "Follow Changed",
  "Newsletter Subscription Changed",
]);

interface RudderEvent {
  type?: string;
  event?: string;
  userId?: string;
  properties?: {
    email?: string;
  };
}

export function transformEvent(event: RudderEvent): unknown {
  if (event.type !== "track") {
    return undefined;
  }
  if (typeof event.event !== "string" || !FOLLOW_EVENT_NAMES.has(event.event)) {
    return undefined;
  }

  const email = event.properties?.email;
  if (typeof email === "string" && email.length > 0) {
    return { ...event, userId: email };
  }
  return event;
}
