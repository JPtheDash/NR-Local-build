import { and, asc, eq, inArray, lt, sql } from "drizzle-orm";

import { getDb } from "@/lib/db/db";
import { deviceTokens, syncOutbox } from "@/lib/db/schema";
import { assertOutboxPayload } from "@/lib/follows/outbox-kinds";
import type { DeviceTokenPlatform } from "@/lib/push/device-tokens";

export type { DeviceTokenPlatform } from "@/lib/push/device-tokens";

export type RegisterDeviceTokenInput = {
  token: string;
  platform: DeviceTokenPlatform;
  userId: string;
};

export type DeviceTokenProjectionRow = {
  token: string;
  platform: DeviceTokenPlatform;
  active: boolean;
  lastSeenAt: Date;
};

function deviceTokenOutbox(
  userId: string,
  token: string,
  platform: DeviceTokenPlatform,
) {
  return {
    subject: userId,
    kind: "device-token",
    payload: assertOutboxPayload("device-token", { token, platform }),
  };
}

/** The device-tokens slice of the application store (see dbStore). */
export const deviceTokensStore = {
  // Returns whether anything was enqueued so the caller can skip the drain on a
  // no-op re-registration (the shell re-posts the same token on every launch).
  async register(input: RegisterDeviceTokenInput): Promise<{
    enqueued: boolean;
  }> {
    return getDb().transaction(async (tx) => {
      // Serialize all registrations of this token: FOR UPDATE can't lock a row
      // that doesn't exist yet, so two accounts registering an unseen token
      // would both insert and the loser would hit the active-token unique index.
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtext(${input.token}))`,
      );

      const existing = await tx
        .select({
          userId: deviceTokens.userId,
          platform: deviceTokens.platform,
        })
        .from(deviceTokens)
        .where(
          and(
            eq(deviceTokens.token, input.token),
            eq(deviceTokens.active, true),
          ),
        )
        .for("update");
      const activeOwner = existing[0];

      if (
        activeOwner?.userId === input.userId &&
        activeOwner.platform === input.platform
      ) {
        await tx
          .update(deviceTokens)
          .set({ lastSeenAt: sql`now()` })
          .where(
            and(
              eq(deviceTokens.userId, input.userId),
              eq(deviceTokens.token, input.token),
            ),
          );
        return { enqueued: false };
      }

      // A token moving to a new account tombstones the old owner's row so the
      // projector removes it from that person's Customer.io device set.
      if (activeOwner != null && activeOwner.userId !== input.userId) {
        await tx
          .update(deviceTokens)
          .set({ active: false, lastSeenAt: sql`now()` })
          .where(
            and(
              eq(deviceTokens.userId, activeOwner.userId),
              eq(deviceTokens.token, input.token),
            ),
          );
        await tx
          .insert(syncOutbox)
          .values(
            deviceTokenOutbox(
              activeOwner.userId,
              input.token,
              activeOwner.platform,
            ),
          );
      }

      await tx
        .insert(deviceTokens)
        .values({
          token: input.token,
          platform: input.platform,
          userId: input.userId,
          active: true,
        })
        .onConflictDoUpdate({
          target: [deviceTokens.userId, deviceTokens.token],
          set: {
            active: true,
            platform: input.platform,
            lastSeenAt: sql`now()`,
          },
        });
      await tx
        .insert(syncOutbox)
        .values(deviceTokenOutbox(input.userId, input.token, input.platform));
      return { enqueued: true };
    });
  },

  // Active and tombstoned rows both — the projector adds the active ones and
  // removes the tombstones.
  async listForProjection(userId: string): Promise<DeviceTokenProjectionRow[]> {
    return getDb()
      .select({
        token: deviceTokens.token,
        platform: deviceTokens.platform,
        active: deviceTokens.active,
        lastSeenAt: deviceTokens.lastSeenAt,
      })
      .from(deviceTokens)
      .where(eq(deviceTokens.userId, userId));
  },

  // Called by the projector once a tombstone has been removed downstream, so
  // resolved tombstones don't re-fire a delete on every future projection.
  async deleteTombstone(userId: string, token: string): Promise<void> {
    await getDb()
      .delete(deviceTokens)
      .where(
        and(
          eq(deviceTokens.userId, userId),
          eq(deviceTokens.token, token),
          eq(deviceTokens.active, false),
        ),
      );
  },

  // Called by the projector for a user with no primary email: there is no
  // Customer.io person to remove a tombstoned token from, so the removal is
  // vacuous and the tombstone can be resolved outright. Without this the rows
  // would be orphaned — the no-email projection still consumes the outbox
  // rows, and tombstoneStale only ever touches active rows.
  async deleteTombstonesForUser(userId: string): Promise<void> {
    await getDb()
      .delete(deviceTokens)
      .where(
        and(eq(deviceTokens.userId, userId), eq(deviceTokens.active, false)),
      );
  },

  // Tombstones up to `limit` tokens last seen before `cutoff` and enqueues each
  // for removal — an OS token rotation leaves the old token active and never
  // re-posted, so its lastSeenAt freezes and this retires it. Returns the count
  // so the caller can loop until dry. SKIP LOCKED yields any token a concurrent
  // register() is refreshing (which makes it fresh again anyway).
  async tombstoneStale(cutoff: Date, limit: number): Promise<number> {
    return getDb().transaction(async (tx) => {
      const stale = await tx
        .select({
          id: deviceTokens.id,
          userId: deviceTokens.userId,
          token: deviceTokens.token,
          platform: deviceTokens.platform,
        })
        .from(deviceTokens)
        .where(
          and(
            eq(deviceTokens.active, true),
            lt(deviceTokens.lastSeenAt, cutoff),
          ),
        )
        .orderBy(asc(deviceTokens.lastSeenAt))
        .limit(limit)
        .for("update", { skipLocked: true });
      if (stale.length === 0) {
        return 0;
      }

      // One UPDATE + one INSERT for the whole batch, not per row.
      await tx
        .update(deviceTokens)
        .set({ active: false })
        .where(
          inArray(
            deviceTokens.id,
            stale.map((row) => row.id),
          ),
        );
      await tx
        .insert(syncOutbox)
        .values(
          stale.map((row) =>
            deviceTokenOutbox(row.userId, row.token, row.platform),
          ),
        );
      return stale.length;
    });
  },
};
