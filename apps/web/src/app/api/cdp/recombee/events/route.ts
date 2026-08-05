import { addDetailView } from "@nr/recombee/add-detail-view";
import {
  addUser,
  deleteUser,
  mergeUsers,
  setUserEmail,
} from "@nr/recombee/users";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { env } from "@/env";
import { checkRelayDelivery } from "@/lib/cdp/relay-guard";
import { getRecombeeClient, isRecombeeConfigured } from "@/lib/recombee/client";

// RudderStack delivers one event per request, and the Recombee write is
// signed HERE, at delivery time: Recombee request signatures expire after
// ~30 seconds, so nothing pre-signed would survive RudderStack's retry
// queue. That queue is the resiliency this leg exists for.
//
// alias — identity continuity: previousId (the identity being retired)
// folds into userId (the survivor) via Merge Users.
const aliasEventSchema = z.object({
  type: z.literal("alias"),
  previousId: z.string().min(1),
  userId: z.string().min(1),
});

// track 'Article Viewed' — a detail-view interaction. The acting identity is
// userId when signed in, anonymousId otherwise. originalTimestamp preserves
// the true view time across retries; recommId attributes the view to the
// recommendation that produced it.
const articleViewedSchema = z.object({
  type: z.literal("track"),
  event: z.literal("Article Viewed"),
  userId: z.string().min(1).optional(),
  anonymousId: z.string().min(1).optional(),
  originalTimestamp: z.iso.datetime().optional(),
  properties: z.object({
    articleId: z.string().min(1),
    recommId: z.string().min(1).optional(),
  }),
});

// track 'User Created' / 'User Updated' — the Clerk user lifecycle, relayed
// from the Clerk webhook source. Recombee has no update-user operation, so both
// map to Set User Values; cascadeCreate covers the not-yet-seen user, which is
// why creation needs no separate Add User call.
const userUpsertedSchema = z.object({
  type: z.literal("track"),
  event: z.enum(["User Created", "User Updated"]),
  userId: z.string().min(1),
  properties: z.object({ email: z.string().min(1).optional() }),
});

// track 'User Deleted' — relayed to Recombee Delete User. A missing user is a
// converged retry (handled in deleteUser), so it still returns 200.
const userDeletedSchema = z.object({
  type: z.literal("track"),
  event: z.literal("User Deleted"),
  userId: z.string().min(1),
});

const eventSchema = z.union([
  aliasEventSchema,
  articleViewedSchema,
  userUpsertedSchema,
  userDeletedSchema,
]);

type AliasEvent = z.infer<typeof aliasEventSchema>;
type ArticleViewedEvent = z.infer<typeof articleViewedSchema>;
type UserUpsertedEvent = z.infer<typeof userUpsertedSchema>;
type UserDeletedEvent = z.infer<typeof userDeletedSchema>;

async function relayAlias({ previousId, userId }: AliasEvent) {
  if (previousId === userId) {
    return NextResponse.json({ message: "Ignored" });
  }

  // "source-not-found" means a retried delivery whose previous attempt
  // already merged (Recombee deletes the source user) — converged, so 200.
  const { outcome } = await mergeUsers({
    client: getRecombeeClient(),
    targetUserId: userId,
    sourceUserId: previousId,
  });
  return NextResponse.json({ message: "Merged", outcome });
}

async function relayArticleViewed(event: ArticleViewedEvent) {
  const viewerId = event.userId ?? event.anonymousId;
  if (!viewerId) {
    return NextResponse.json({ message: "No viewer identity" });
  }

  await addDetailView({
    client: getRecombeeClient(),
    userId: viewerId,
    itemId: event.properties.articleId,
    timestamp: event.originalTimestamp,
    recommId: event.properties.recommId,
  });
  return NextResponse.json({ message: "Viewed", viewerId });
}

async function relayUserUpserted(event: UserUpsertedEvent) {
  const { userId } = event;
  const { email } = event.properties;

  if (email) {
    // cascadeCreate registers the user and sets the email in one call, so a
    // created user with an email needs no separate Add User.
    await setUserEmail({ client: getRecombeeClient(), userId, email });
    return NextResponse.json({ message: "Upserted", userId });
  }

  // No email to sync. A created user is still registered so it exists in
  // Recombee from sign-up; an updated user with nothing to change is a no-op.
  if (event.event === "User Created") {
    const { outcome } = await addUser({ client: getRecombeeClient(), userId });
    return NextResponse.json({ message: "Created", userId, outcome });
  }

  return NextResponse.json({ message: "Ignored" });
}

async function relayUserDeleted(event: UserDeletedEvent) {
  const { outcome } = await deleteUser({
    client: getRecombeeClient(),
    userId: event.userId,
  });
  return NextResponse.json({ message: "Deleted", outcome });
}

export async function POST(request: NextRequest) {
  const guard = checkRelayDelivery(
    request,
    env.CDP_CONTENT_RELAY_SECRET,
    isRecombeeConfigured,
  );
  if (!guard.ok) {
    return guard.response;
  }

  const parsed = eventSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Bad Request" }, { status: 400 });
  }

  const { data } = parsed;
  try {
    if (data.type === "alias") {
      return await relayAlias(data);
    }
    if (data.event === "Article Viewed") {
      return await relayArticleViewed(data);
    }
    if (data.event === "User Deleted") {
      return await relayUserDeleted(data);
    }
    return await relayUserUpserted(data);
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Recombee user events relay failed", {
      type: parsed.data.type,
      error,
    });
    const message = error instanceof Error ? error.message : "Unknown error";
    // 5xx makes RudderStack retry the delivery — the point of this leg.
    return NextResponse.json({ message }, { status: 500 });
  }
}
