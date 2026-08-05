/**
 * src/clerk-to-warehouse.ts
 *
 * RudderStack user transformation, attached to the dedicated "Clerk Snowflake"
 * destination. The Clerk Webhooks source wraps each Clerk (Svix) delivery as a
 * track event with the full Clerk envelope ({ type, data, object, ... }) under
 * event.properties. This transform reshapes it for the warehouse:
 *
 *   - user.created / user.updated -> identify, keyed by the Clerk user id, with
 *     profile fields in context.traits. RudderStack upserts these into a
 *     current-state `users` table and logs each change in `identifies`.
 *   - everything else (user.deleted, session.*, email.*, sms.*, organization.*)
 *     -> a track named after the Clerk event type, associated with a user id
 *     when Clerk provides one. user.deleted stays a track: identify has no
 *     delete semantics, so the track is the tombstone.
 *
 * The raw envelope is left on event.properties, so the warehouse still captures
 * the full payload alongside the reshaped identity. Only this destination is fed
 * by the Clerk source, but the type guard keeps it a no-op on anything else.
 *
 * Authored in TypeScript; `pnpm build` bundles it to dist/clerk-to-warehouse.js
 * before scripts/sync-transformations.sh publishes it.
 */
interface ClerkEmailAddress {
  id?: string;
  email_address?: string;
}

interface ClerkData {
  id?: string;
  user_id?: string;
  primary_email_address_id?: string;
  email_addresses?: ClerkEmailAddress[];
  first_name?: string | null;
  last_name?: string | null;
  username?: string | null;
  image_url?: string | null;
  created_at?: number;
  updated_at?: number;
  last_sign_in_at?: number | null;
  banned?: boolean;
  [key: string]: unknown;
}

interface ClerkEnvelope {
  type?: string;
  object?: string;
  data?: ClerkData;
  [key: string]: unknown;
}

interface RudderEvent {
  type?: string;
  event?: string;
  userId?: string;
  anonymousId?: string;
  properties?: ClerkEnvelope;
  context?: { traits?: Record<string, unknown>; [key: string]: unknown };
  [key: string]: unknown;
}

function toIso(ms?: number | null): string | undefined {
  if (ms === null || ms === undefined) {
    return undefined;
  }
  const d = new Date(ms);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

function primaryEmail(data: ClerkData): string | undefined {
  const list = Array.isArray(data.email_addresses) ? data.email_addresses : [];
  const primary = list.find((e) => e && e.id === data.primary_email_address_id);
  return (primary ?? list[0])?.email_address;
}

function userTraits(data: ClerkData): Record<string, unknown> {
  return {
    email: primaryEmail(data),
    firstName: data.first_name ?? undefined,
    lastName: data.last_name ?? undefined,
    username: data.username ?? undefined,
    imageUrl: data.image_url ?? undefined,
    createdAt: toIso(data.created_at),
    updatedAt: toIso(data.updated_at),
    lastSignInAt: toIso(data.last_sign_in_at),
    banned: data.banned ?? undefined,
  };
}

export function transformEvent(event: RudderEvent): unknown {
  const body = event.properties;
  const clerkType = body?.type;
  // Not a Clerk envelope (no event type under properties): leave untouched.
  if (!body || typeof clerkType !== "string") {
    return event;
  }

  const data: ClerkData = body.data ?? {};

  if (clerkType === "user.created" || clerkType === "user.updated") {
    event.type = "identify";
    if (data.id) {
      event.userId = String(data.id);
    }
    event.context = event.context ?? {};
    event.context.traits = {
      ...event.context.traits,
      ...userTraits(data),
    };
    return event;
  }

  event.type = "track";
  event.event = clerkType;
  const userId = clerkType.startsWith("user.") ? data.id : data.user_id;
  if (userId) {
    event.userId = String(userId);
  }
  return event;
}
