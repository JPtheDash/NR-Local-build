import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { env } from "@/env";
import { dbStore } from "@/lib/db/store";
import { drainBudgetMs, drainOutbox } from "@/lib/follows/drain-outbox";
import { isAuthorizedCronRequest } from "@/lib/jobs/cron-auth";
import { STALE_DEVICE_TOKEN_DAYS } from "@/lib/push/device-tokens";

export const maxDuration = 300;

const BATCH_SIZE = 500;
// Hard cap on batches so a pathological backlog can't run past maxDuration; the
// remainder is retired on the next daily run.
const MAX_BATCHES = 50;
const DAY_MS = 24 * 60 * 60 * 1000;

// Retires device tokens an OS rotation left active-but-abandoned: tombstones
// them (which enqueues their removal from Customer.io) then drains, so both our
// table and the person's Customer.io device set stay bounded.
async function handle(request: NextRequest) {
  const secret = env.CRON_SECRET;
  if (typeof secret !== "string") {
    return NextResponse.json(
      { message: "CRON_SECRET is not configured." },
      { status: 503 },
    );
  }
  if (!isAuthorizedCronRequest(request, secret)) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const startedAt = Date.now();
  const budgetMs = drainBudgetMs(maxDuration);
  const cutoff = new Date(startedAt - STALE_DEVICE_TOKEN_DAYS * DAY_MS);
  let retired = 0;
  for (let batch = 0; batch < MAX_BATCHES; batch += 1) {
    // Both the batch cap and this clock bound the loop, so a large backlog
    // can't spend the whole invocation here; the rest waits for tomorrow.
    if (Date.now() - startedAt >= budgetMs) {
      break;
    }
    const count = await dbStore.deviceTokens.tombstoneStale(cutoff, BATCH_SIZE);
    retired += count;
    if (count < BATCH_SIZE) {
      break;
    }
  }

  // Drain within the time the tombstone loop left; anything unfinished is
  // caught by the hourly drain-outbox cron.
  await drainOutbox(Math.max(0, budgetMs - (Date.now() - startedAt)));
  return NextResponse.json({ message: "Pruned.", retired });
}

// Vercel cron invokes with GET; POST kept for manual triggering.
export async function GET(request: NextRequest) {
  return handle(request);
}

export async function POST(request: NextRequest) {
  return handle(request);
}
