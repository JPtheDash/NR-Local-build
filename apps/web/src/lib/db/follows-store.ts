import { and, asc, desc, eq, gt, inArray, sql } from "drizzle-orm";

import { getDb } from "@/lib/db/db";
import { follows, syncOutbox } from "@/lib/db/schema";
import { assertOutboxPayload } from "@/lib/follows/outbox-kinds";
import type { FollowTargetType } from "@/lib/follows/follow-target-types";

export type FollowRow = {
  targetType: FollowTargetType;
  targetId: string;
};

export type DatedFollowRow = {
  targetId: string;
  createdAt: Date;
};

export type SetFollowInput = {
  userId: string;
  targetType: FollowTargetType;
  targetId: string;
  active: boolean;
  anonymousId: string | null;
};

/** The follows slice of the application store (see dbStore). */
export const followsStore = {
  // The state-row change and the outbox row commit atomically; the outbox
  // payload is the only sanctioned way an outbox row gets written.
  async setFollow(input: SetFollowInput): Promise<void> {
    const payload = assertOutboxPayload("follow", {
      targetType: input.targetType,
      targetId: input.targetId,
      active: input.active,
      anonymousId: input.anonymousId,
    });
    await getDb().transaction(async (tx) => {
      await (input.active
        ? tx
            .insert(follows)
            .values({
              userId: input.userId,
              targetType: input.targetType,
              targetId: input.targetId,
            })
            .onConflictDoNothing({
              target: [follows.userId, follows.targetType, follows.targetId],
            })
        : tx
            .delete(follows)
            .where(
              and(
                eq(follows.userId, input.userId),
                eq(follows.targetType, input.targetType),
                eq(follows.targetId, input.targetId),
              ),
            ));
      await tx
        .insert(syncOutbox)
        .values({ subject: input.userId, kind: "follow", payload });
    });
  },

  async listByUser(userId: string): Promise<FollowRow[]> {
    return getDb()
      .select({ targetType: follows.targetType, targetId: follows.targetId })
      .from(follows)
      .where(eq(follows.userId, userId));
  },

  // Newest-followed first — the display order of the Saved Articles list.
  async listByUserAndType(
    userId: string,
    targetType: FollowTargetType,
    limit: number,
    offset = 0,
  ): Promise<DatedFollowRow[]> {
    return getDb()
      .select({ targetId: follows.targetId, createdAt: follows.createdAt })
      .from(follows)
      .where(
        and(eq(follows.userId, userId), eq(follows.targetType, targetType)),
      )
      .orderBy(desc(follows.createdAt))
      .limit(limit)
      .offset(offset);
  },

  async countByUserAndType(
    userId: string,
    targetType: FollowTargetType,
  ): Promise<number> {
    const [row] = await getDb()
      .select({ count: sql<number>`count(*)::int` })
      .from(follows)
      .where(
        and(eq(follows.userId, userId), eq(follows.targetType, targetType)),
      );
    return row?.count ?? 0;
  },

  // Prune-only removal for follows whose target no longer exists (e.g. a
  // saved article deleted from the CMS). Skips the sync outbox on purpose:
  // there is no remote item left to unfollow.
  async deleteByUserAndTargetIds(
    userId: string,
    targetType: FollowTargetType,
    targetIds: readonly string[],
  ): Promise<void> {
    if (targetIds.length === 0) {
      return;
    }
    await getDb()
      .delete(follows)
      .where(
        and(
          eq(follows.userId, userId),
          eq(follows.targetType, targetType),
          inArray(follows.targetId, [...targetIds]),
        ),
      );
  },

  // Keyset batch enumeration for the ops reconcile script.
  async listDistinctUserIds(
    afterUserId: string | null,
    limit: number,
  ): Promise<string[]> {
    const rows = await getDb()
      .selectDistinct({ userId: follows.userId })
      .from(follows)
      .where(afterUserId == null ? undefined : gt(follows.userId, afterUserId))
      .orderBy(asc(follows.userId))
      .limit(limit);
    return rows.map((row) => row.userId);
  },
};
