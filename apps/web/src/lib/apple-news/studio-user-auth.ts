import { createHash } from "node:crypto";

import { env } from "@/env";

export type StudioUser = {
  id: string;
};

type CacheEntry = {
  user: StudioUser;
  expiresAt: number;
};

const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_MAX_ENTRIES = 200;

const userCache = new Map<string, CacheEntry>();

const evictStaleEntries = (now: number): void => {
  if (userCache.size <= CACHE_MAX_ENTRIES) {
    return;
  }
  for (const [key, entry] of userCache) {
    if (entry.expiresAt <= now) {
      userCache.delete(key);
    }
  }
  while (userCache.size > CACHE_MAX_ENTRIES) {
    const oldestKey = userCache.keys().next().value;
    if (oldestKey === undefined) {
      return;
    }
    userCache.delete(oldestKey);
  }
};

const bearerToken = (request: Request): string | undefined => {
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) {
    return undefined;
  }
  const token = header.slice("Bearer ".length).trim();
  return token === "" ? undefined : token;
};

const hashToken = (token: string): string =>
  createHash("sha256").update(token).digest("hex");

const parseUser = (payload: unknown): StudioUser | undefined => {
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("id" in payload) ||
    typeof payload.id !== "string" ||
    payload.id === ""
  ) {
    return undefined;
  }
  return { id: payload.id };
};

export const clearStudioUserCache = (): void => {
  userCache.clear();
};

const readCachedUser = (
  cacheKey: string,
  now: number,
): StudioUser | undefined => {
  const entry = userCache.get(cacheKey);
  if (entry !== undefined && entry.expiresAt > now) {
    return entry.user;
  }
  userCache.delete(cacheKey);
  return undefined;
};

export async function requireStudioUser(
  request: Request,
  fetchImpl: typeof fetch = fetch,
): Promise<StudioUser | undefined> {
  const token = bearerToken(request);
  // eslint-disable-next-line security/detect-possible-timing-attacks -- presence check, not a secret comparison
  if (token === undefined) {
    return undefined;
  }
  const cacheKey = hashToken(token);
  const now = Date.now();
  const cachedUser = readCachedUser(cacheKey, now);
  if (cachedUser !== undefined) {
    return cachedUser;
  }
  const response = await fetchImpl(
    `https://${env.NEXT_PUBLIC_SANITY_PROJECT_ID}.api.sanity.io/v2021-06-07/users/me`,
    { headers: { Authorization: `Bearer ${token}` } },
  ).catch(() => null);
  if (!response?.ok) {
    return undefined;
  }
  const payload: unknown = await response.json().catch(() => null);
  const user = parseUser(payload);
  if (user === undefined) {
    return undefined;
  }
  userCache.set(cacheKey, { user, expiresAt: now + CACHE_TTL_MS });
  evictStaleEntries(now);
  return user;
}
