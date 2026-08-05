import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { NextResponse, after } from "next/server";
import type { NextRequest } from "next/server";

import { env } from "@/env";
import { dbStore, normalizeEmail } from "@/lib/db/store";
import { drainBudgetMs, drainOutbox } from "@/lib/follows/drain-outbox";

// The wake-on-write drain budget derives from this ceiling (drain budget =
// maxDuration − 15s buffer); keep them in sync via drainBudgetMs(maxDuration).
export const maxDuration = 60;

// Clerk is the only place a primary-email change is visible — no outbox write
// happens on its own, so without this hook the old email's Customer.io person
// would keep the user's history and devices until their next follow/device
// write. The hook detects the change, migrates the address-scoped newsletter
// rows, and enqueues a reconcile; the projector owns the Customer.io merge
// (and still self-heals on the user's next write if a delivery is missed).
export async function POST(request: NextRequest) {
  const signingSecret = env.CLERK_WEBHOOK_SIGNING_SECRET;
  if (signingSecret == null) {
    return NextResponse.json(
      { message: "CLERK_WEBHOOK_SIGNING_SECRET is not configured." },
      { status: 503 },
    );
  }
  if (env.DATABASE_URL == null) {
    return NextResponse.json(
      { message: "Database is not configured." },
      { status: 503 },
    );
  }

  let event: Awaited<ReturnType<typeof verifyWebhook>>;
  try {
    event = await verifyWebhook(request, { signingSecret });
  } catch {
    return NextResponse.json(
      { message: "Invalid webhook signature." },
      { status: 400 },
    );
  }

  if (event.type !== "user.updated") {
    return NextResponse.json({ message: "Ignored." });
  }

  const userId = event.data.id;
  const primaryEmail = event.data.email_addresses.find(
    (address) => address.id === event.data.primary_email_address_id,
  )?.email_address;
  const normalizedPrimary =
    primaryEmail == null ? null : normalizeEmail(primaryEmail);

  // Never projected (nothing to move) or nothing to compare — the next
  // projection simply records whatever email it uses.
  const projectedEmail = await dbStore.customerioProjectedEmails.get(userId);
  if (
    projectedEmail === null ||
    normalizedPrimary === null ||
    normalizedPrimary === projectedEmail
  ) {
    return NextResponse.json({ message: "No projection change." });
  }

  // Full-merge semantics (product decision 2026-08-03): the old address's
  // live newsletter subscriptions follow the person to the new address, and
  // every old row is deleted so a later address-scoped sync can't recreate
  // the old email's Customer.io person — which the projector (triggered by
  // the reconcile below) is about to merge away.
  await dbStore.newsletterSubscriptions.migrateAddress(
    projectedEmail,
    normalizedPrimary,
  );

  // Re-project the user's full state; the projector notices the recorded
  // email differs and merges the old person into the new one.
  // follow-reconcile also refreshes recombee — harmless, and email changes
  // are rare.
  await dbStore.syncOutbox.enqueue(userId, "follow-reconcile", {
    reason: "primary-email-changed",
  });
  after(() => drainOutbox(drainBudgetMs(maxDuration)));
  return NextResponse.json({ message: "Reconcile enqueued." });
}
