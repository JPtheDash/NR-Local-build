/**
 * apps/cdp/src/clerk-to-recombee.ts
 *
 * RudderStack user transformation, attached to the "Recombee Clerk User Relay"
 * webhook destination (same /api/cdp/recombee/events endpoint as the web-events
 * relay, but a separate destination because a destination runs exactly one
 * transformation). The Clerk Webhooks source wraps each Clerk (Svix) delivery
 * as a track event with the full Clerk envelope ({ type, data, object, ... })
 * under event.properties. This transform KEEPS only the user lifecycle and
 * reshapes each into the thin contract the relay consumes:
 *
 *   - user.created / user.updated -> track 'User Created' / 'User Updated' with
 *     { userId, properties.email }. The relay maps both to Set User Values
 *     (cascadeCreate covers the not-yet-seen user; Recombee has no update-user
 *     operation, so creation and update are the same call).
 *   - user.deleted -> track 'User Deleted' with { userId }, relayed to Delete
 *     User.
 *
 * Everything else (session.*, email.*, organization.*, …) is DROPPED (returns
 * undefined). Authored in TypeScript; `pnpm build` bundles it to
 * dist/clerk-to-recombee.js before scripts/sync-transformations.sh publishes it.
 */
interface ClerkEmailAddress {
  id?: string;
  email_address?: string;
}

interface ClerkData {
  id?: string;
  primary_email_address_id?: string;
  email_addresses?: ClerkEmailAddress[];
  [key: string]: unknown;
}

interface ClerkEnvelope {
  type?: string;
  data?: ClerkData;
  [key: string]: unknown;
}

interface RudderEvent {
  type?: string;
  event?: string;
  userId?: string;
  properties?: ClerkEnvelope;
  [key: string]: unknown;
}

function primaryEmail(data: ClerkData): string | undefined {
  const list = Array.isArray(data.email_addresses) ? data.email_addresses : [];
  const primary = list.find((e) => e && e.id === data.primary_email_address_id);
  return (primary ?? list[0])?.email_address;
}

function upsertEventName(clerkType: string): string | undefined {
  if (clerkType === "user.created") {
    return "User Created";
  }
  if (clerkType === "user.updated") {
    return "User Updated";
  }
  return undefined;
}

export function transformEvent(event: RudderEvent): unknown {
  const body = event.properties;
  const clerkType = body?.type;
  if (!body || typeof clerkType !== "string") {
    return undefined;
  }

  const data: ClerkData = body.data ?? {};
  const userId = data.id ? String(data.id) : undefined;
  // Every user lifecycle event carries the Clerk user id; without it there is
  // nothing to address in Recombee.
  if (!userId) {
    return undefined;
  }

  const upsertEvent = upsertEventName(clerkType);
  if (upsertEvent) {
    event.type = "track";
    event.event = upsertEvent;
    event.userId = userId;
    event.properties = { email: primaryEmail(data) };
    return event;
  }

  if (clerkType === "user.deleted") {
    event.type = "track";
    event.event = "User Deleted";
    event.userId = userId;
    event.properties = {};
    return event;
  }

  return undefined;
}
