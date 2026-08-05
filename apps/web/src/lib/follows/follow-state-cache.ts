import { followStateSchema } from "@/lib/follows/follow-state-schema";
import type { FollowState } from "@/lib/follows/types";
import { isValkeyConfigured, valkeyCommand } from "@/lib/valkey";

const FOLLOW_STATE_TTL_SECONDS = 24 * 60 * 60;

function cacheKey(userId: string): string {
  return `follow-state:${userId}`;
}

type InMemoryEntry = {
  value: string;
  expiresAt: number;
};

const inMemoryCache = new Map<string, InMemoryEntry>();

function readInMemory(key: string): string | null {
  const entry = inMemoryCache.get(key);
  if (entry == null || entry.expiresAt <= Date.now()) {
    inMemoryCache.delete(key);
    return null;
  }
  return entry.value;
}

function parseFollowState(raw: unknown): FollowState | null {
  if (typeof raw !== "string") {
    return null;
  }
  try {
    const parsed = followStateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export const followStateCache = {
  async get(userId: string): Promise<FollowState | null> {
    if (!isValkeyConfigured()) {
      return parseFollowState(readInMemory(cacheKey(userId)));
    }
    try {
      return parseFollowState(await valkeyCommand(["GET", cacheKey(userId)]));
    } catch {
      return null;
    }
  },

  async set(userId: string, state: FollowState): Promise<void> {
    const value = JSON.stringify(state);
    if (!isValkeyConfigured()) {
      inMemoryCache.set(cacheKey(userId), {
        value,
        expiresAt: Date.now() + FOLLOW_STATE_TTL_SECONDS * 1000,
      });
      return;
    }
    try {
      await valkeyCommand([
        "SET",
        cacheKey(userId),
        value,
        "EX",
        FOLLOW_STATE_TTL_SECONDS,
      ]);
    } catch {
      // Best-effort: a failed SET just means the next read rebuilds.
    }
  },

  // Delete-on-write: mutation handlers drop the key after commit so the next
  // read rebuilds from Postgres. This cannot cache a stale race.
  async delete(userId: string): Promise<void> {
    if (!isValkeyConfigured()) {
      inMemoryCache.delete(cacheKey(userId));
      return;
    }
    try {
      await valkeyCommand(["DEL", cacheKey(userId)]);
    } catch {
      // Best-effort: the 24h TTL bounds staleness if the DEL is lost.
    }
  },
};

export function resetFollowStateCacheForTests(): void {
  inMemoryCache.clear();
}
