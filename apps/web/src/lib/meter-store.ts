import { isValkeyConfigured, valkeyCommand } from "@/lib/valkey";

const METER_TTL_SECONDS = 60 * 24 * 60 * 60;

export type MeterStore = {
  getUnlocked(userId: string, month: string): Promise<Set<string>>;
  tryUnlockFree(
    userId: string,
    month: string,
    articleId: string,
    freeQuota: number,
  ): Promise<boolean>;
  getCredits(userId: string): Promise<number>;
  trySpendCredit(
    userId: string,
    month: string,
    articleId: string,
  ): Promise<boolean>;
  grantCredits(
    userId: string,
    amount: number,
    dedupeKey: string,
  ): Promise<boolean>;
};

type InMemoryGrantRecord = {
  amount: number;
};

const inMemoryUnlocked = new Map<string, Set<string>>();
const inMemoryCredits = new Map<string, number>();
const inMemoryGrants = new Map<string, InMemoryGrantRecord>();

function meterKey(userId: string, month: string): string {
  return `${userId}:${month}`;
}

function getInMemoryUnlockedSet(userId: string, month: string): Set<string> {
  const key = meterKey(userId, month);
  let articles = inMemoryUnlocked.get(key);
  if (articles == null) {
    articles = new Set();
    inMemoryUnlocked.set(key, articles);
  }
  return articles;
}

function grantCreditsInMemory(
  userId: string,
  amount: number,
  dedupeKey: string,
): boolean {
  if (inMemoryGrants.has(dedupeKey)) {
    return false;
  }

  inMemoryGrants.set(dedupeKey, { amount });
  inMemoryCredits.set(userId, (inMemoryCredits.get(userId) ?? 0) + amount);
  return true;
}

function tryUnlockFreeInMemory(
  userId: string,
  month: string,
  articleId: string,
  freeQuota: number,
): boolean {
  const articles = getInMemoryUnlockedSet(userId, month);
  if (articles.has(articleId)) {
    return false;
  }

  if (articles.size >= freeQuota) {
    return false;
  }

  articles.add(articleId);
  return true;
}

function trySpendCreditInMemory(
  userId: string,
  month: string,
  articleId: string,
): boolean {
  const articles = getInMemoryUnlockedSet(userId, month);
  if (articles.has(articleId)) {
    return false;
  }

  const credits = inMemoryCredits.get(userId) ?? 0;
  if (credits <= 0) {
    return false;
  }

  inMemoryCredits.set(userId, credits - 1);
  articles.add(articleId);
  return true;
}

function kvMeterSetKey(userId: string, month: string): string {
  return `meter:${userId}:${month}`;
}

function kvCreditsKey(userId: string): string {
  return `credits:${userId}`;
}

const TRY_UNLOCK_FREE_SCRIPT = `
if redis.call('SISMEMBER', KEYS[1], ARGV[1]) == 1 then
  return 0
end
local count = redis.call('SCARD', KEYS[1])
if count >= tonumber(ARGV[2]) then
  return 0
end
redis.call('SADD', KEYS[1], ARGV[1])
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[3]))
return 1
`;

const TRY_SPEND_CREDIT_SCRIPT = `
if redis.call('SISMEMBER', KEYS[2], ARGV[1]) == 1 then
  return 0
end
local credits = tonumber(redis.call('GET', KEYS[1]) or '0')
if credits <= 0 then
  return 0
end
redis.call('DECR', KEYS[1])
redis.call('SADD', KEYS[2], ARGV[1])
redis.call('EXPIRE', KEYS[2], tonumber(ARGV[2]))
return 1
`;

const GRANT_CREDITS_SCRIPT = `
if redis.call('SET', KEYS[1], '1', 'NX', 'EX', tonumber(ARGV[2])) then
  redis.call('INCRBY', KEYS[2], tonumber(ARGV[1]))
  return 1
end
return 0
`;

async function getUnlockedKv(
  userId: string,
  month: string,
): Promise<Set<string>> {
  const result = await valkeyCommand([
    "SMEMBERS",
    kvMeterSetKey(userId, month),
  ]);
  if (!Array.isArray(result)) {
    return new Set();
  }
  return new Set(
    result.filter((value): value is string => typeof value === "string"),
  );
}

async function tryUnlockFreeKv(
  userId: string,
  month: string,
  articleId: string,
  freeQuota: number,
): Promise<boolean> {
  const result = await valkeyCommand([
    "EVAL",
    TRY_UNLOCK_FREE_SCRIPT,
    1,
    kvMeterSetKey(userId, month),
    articleId,
    freeQuota,
    METER_TTL_SECONDS,
  ]);
  return result === 1;
}

async function getCreditsKv(userId: string): Promise<number> {
  const result = await valkeyCommand(["GET", kvCreditsKey(userId)]);
  if (result == null) {
    return 0;
  }
  if (typeof result === "number") {
    return Number.isFinite(result) && result > 0 ? result : 0;
  }
  if (typeof result === "string") {
    const credits = Number.parseInt(result, 10);
    return Number.isFinite(credits) && credits > 0 ? credits : 0;
  }
  return 0;
}

async function trySpendCreditKv(
  userId: string,
  month: string,
  articleId: string,
): Promise<boolean> {
  const result = await valkeyCommand([
    "EVAL",
    TRY_SPEND_CREDIT_SCRIPT,
    2,
    kvCreditsKey(userId),
    kvMeterSetKey(userId, month),
    articleId,
    METER_TTL_SECONDS,
  ]);
  return result === 1;
}

async function grantCreditsKv(
  userId: string,
  amount: number,
  dedupeKey: string,
): Promise<boolean> {
  const result = await valkeyCommand([
    "EVAL",
    GRANT_CREDITS_SCRIPT,
    2,
    `creditgrant:${dedupeKey}`,
    kvCreditsKey(userId),
    amount,
    METER_TTL_SECONDS,
  ]);
  return result === 1;
}

const kvMeterStore: MeterStore = {
  getUnlocked: getUnlockedKv,
  tryUnlockFree: tryUnlockFreeKv,
  getCredits: getCreditsKv,
  trySpendCredit: trySpendCreditKv,
  grantCredits: grantCreditsKv,
};

const inMemoryMeterStore: MeterStore = {
  getUnlocked(userId, month) {
    return Promise.resolve(new Set(getInMemoryUnlockedSet(userId, month)));
  },
  tryUnlockFree(userId, month, articleId, freeQuota) {
    return Promise.resolve(
      tryUnlockFreeInMemory(userId, month, articleId, freeQuota),
    );
  },
  getCredits(userId) {
    return Promise.resolve(inMemoryCredits.get(userId) ?? 0);
  },
  trySpendCredit(userId, month, articleId) {
    return Promise.resolve(trySpendCreditInMemory(userId, month, articleId));
  },
  grantCredits(userId, amount, dedupeKey) {
    return Promise.resolve(grantCreditsInMemory(userId, amount, dedupeKey));
  },
};

export function getMeterStore(): MeterStore {
  return isValkeyConfigured() ? kvMeterStore : inMemoryMeterStore;
}

export function resetMeterStoreForTests(): void {
  inMemoryUnlocked.clear();
  inMemoryCredits.clear();
  inMemoryGrants.clear();
}
