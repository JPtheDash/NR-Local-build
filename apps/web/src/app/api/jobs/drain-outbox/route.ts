import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { env } from "@/env";
import { drainBudgetMs, drainOutbox } from "@/lib/follows/drain-outbox";
import { isAuthorizedCronRequest } from "@/lib/jobs/cron-auth";

// The reconciliation backstop gets a large ceiling (Fluid compute), so its
// derived drain budget sweeps a big backlog in one run.
export const maxDuration = 300;

/**
 * Hourly freshness backstop: wake-on-write alone cannot bound staleness for a
 * user who never returns. Runs the same drainOutbox(); on a normally-empty
 * table the claim query is a PK-ordered LIMIT read — predictable, tiny load.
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

  await drainOutbox(drainBudgetMs(maxDuration));
  return NextResponse.json({ message: "Drained." });
}

// Vercel cron invokes with GET; POST kept for manual triggering.
export async function GET(request: NextRequest) {
  return handle(request);
}

export async function POST(request: NextRequest) {
  return handle(request);
}
