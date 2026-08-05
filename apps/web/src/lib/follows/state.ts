import { dbStore, normalizeEmail } from "@/lib/db/store";
import { followStateCache } from "@/lib/follows/follow-state-cache";
import type { FollowTargetType } from "@/lib/follows/follow-target-types";
import type { FollowState } from "@/lib/follows/types";
import { resolveUserEmail } from "@/lib/identity";

/**
 * Read-through follow state for one user: Valkey first, Postgres rebuild on
 * miss. Follows are queried by Clerk id; the newsletters map by the user's
 * Clerk primary email, since subscriptions are email-keyed.
 *
 * Deliberately not memoized per request: React cache() misbehaves alongside
 * cache components, and the Valkey read-through already makes a duplicate
 * in-request read a single cache GET.
 */
export async function getFollowState(userId: string): Promise<FollowState> {
  const cached = await followStateCache.get(userId);
  if (cached != null) {
    return cached;
  }

  const state = await readFollowStateFromPostgres(userId);
  await followStateCache.set(userId, state);
  return state;
}

/** Mutation handlers call this after commit; the next read rebuilds. */
export async function invalidateFollowState(userId: string): Promise<void> {
  await followStateCache.delete(userId);
}

async function readFollowStateFromPostgres(
  userId: string,
): Promise<FollowState> {
  const [followRows, email] = await Promise.all([
    dbStore.follows.listByUser(userId),
    resolveUserEmail(userId),
  ]);

  const targetIds = (targetType: FollowTargetType): string[] =>
    followRows
      .filter((row) => row.targetType === targetType)
      .map((row) => row.targetId);

  const newsletters: Record<string, boolean> = {};
  if (email != null) {
    const subscriptions = await dbStore.newsletterSubscriptions.listByEmail(
      normalizeEmail(email),
    );
    for (const subscription of subscriptions) {
      newsletters[subscription.newsletterId] = subscription.subscribed;
    }
  }

  return {
    authors: targetIds("author"),
    topics: targetIds("topic"),
    tags: targetIds("tag"),
    sections: targetIds("section"),
    articles: targetIds("article"),
    newsletters,
  };
}
