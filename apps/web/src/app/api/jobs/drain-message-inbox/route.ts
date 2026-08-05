import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { env } from "@/env";
import { dbStore } from "@/lib/db/store";
import { drainBudgetMs } from "@/lib/follows/drain-outbox";
import { isAuthorizedCronRequest } from "@/lib/jobs/cron-auth";
import { drainMessageInbox } from "@/lib/message-inbox/drain";

export const maxDuration = 300;

/**
 * Retry engine and freshness backstop: wake-on-write only fires on a fresh
 * insert, so rows backed off after a failed attempt rely on this cron to be
 * retried. Also prunes done/dead rows past their retention window.
 */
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

  // Awaited on purpose (no after()): the cron run's status and duration in
  // Vercel's logs should reflect the actual drain, not an instant 200.
  await drainMessageInbox(drainBudgetMs(maxDuration));
  await dbStore.messageInbox.prune();
  return NextResponse.json({ message: "Drained." });
}

// Vercel cron invokes with GET; POST kept for manual triggering.
export async function GET(request: NextRequest) {
  return handle(request);
}

export async function POST(request: NextRequest) {
  return handle(request);
}
