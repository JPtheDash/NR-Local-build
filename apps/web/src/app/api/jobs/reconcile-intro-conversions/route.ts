import { createHash, timingSafeEqual } from "node:crypto";

import { after, NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { env } from "@/env";
import { drainBudgetMs } from "@/lib/follows/drain-outbox";
import { drainMessageInbox } from "@/lib/message-inbox/drain";
import { reconcileIntroConversions } from "@/lib/recurly/reconcile-intro-conversions";

export const maxDuration = 300;

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function isAuthorized(request: NextRequest, secret: string): boolean {
  const header = request.headers.get("authorization");
  if (header == null) {
    return false;
  }
  return timingSafeEqual(sha256(header), sha256(`Bearer ${secret}`));
}

/**
 * Final guard for intro-plan conversions: the inline call and webhook retries
 * handle the normal path, so this daily sweep only re-attaches changes that
 * both of those missed (e.g. a CS agent cleared one by hand).
 */
async function handle(request: NextRequest) {
  const secret = env.CRON_SECRET;
  if (typeof secret !== "string") {
    return NextResponse.json(
      { message: "CRON_SECRET is not configured." },
      { status: 503 },
    );
  }
  if (!isAuthorized(request, secret)) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  if (!env.RECURLY_RECONCILIATION_ENABLED) {
    return NextResponse.json({ message: "Reconciliation disabled." });
  }

  const counts = await reconcileIntroConversions();
  // One wake for the whole batch (not per enqueue): the drain sweeps the
  // entire backlog, and the inbox cron remains the backstop.
  if (counts.enqueued > 0) {
    after(() => drainMessageInbox(drainBudgetMs(maxDuration)));
  }
  return NextResponse.json(counts);
}

// Vercel cron invokes with GET; POST kept for manual triggering.
export async function GET(request: NextRequest) {
  return handle(request);
}

export async function POST(request: NextRequest) {
  return handle(request);
}
