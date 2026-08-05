import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { env } from "@/env";
import { apiError } from "@/lib/api/error";
import {
  eventEmail,
  unsubscribeWebhookEventSchema,
} from "@/lib/customerio/webhook-payload";
import { verifyCustomerioWebhook } from "@/lib/customerio/track";
import {
  enqueueMessageAndWake,
  sha256MessageId,
} from "@/lib/message-inbox/enqueue";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const secret = env.CUSTOMERIO_WEBHOOK_SECRET;
  if (typeof secret !== "string") {
    return NextResponse.json(
      { message: "Customer.io webhook secret is not configured." },
      { status: 503 },
    );
  }

  const rawBody = await request.text();
  const verified = verifyCustomerioWebhook({
    rawBody,
    timestampHeader: request.headers.get("x-cio-timestamp"),
    signatureHeader: request.headers.get("x-cio-signature"),
    secret,
  });
  if (!verified) {
    return apiError("WEBHOOK_INVALID", "Invalid webhook signature.", 401);
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return apiError("VALIDATION_ERROR", "Malformed webhook payload.", 400);
  }
  const parsed = unsubscribeWebhookEventSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Unexpected webhook payload.", 400, {
      issues: z.treeifyError(parsed.error),
    });
  }

  if (parsed.data.metric !== "unsubscribed") {
    return NextResponse.json({ message: "Event ignored." });
  }

  const email = eventEmail(parsed.data);
  if (email == null) {
    return NextResponse.json({ message: "No email on event; ignored." });
  }

  // The one remaining 500: a failed insert leans on Customer.io's redelivery.
  try {
    await enqueueMessageAndWake(
      {
        source: "customerio",
        messageId: parsed.data.event_id ?? sha256MessageId(rawBody),
        // Lowercased so case-variant deliveries for one person share a group.
        groupKey: email.toLowerCase(),
        payload: parsed.data,
      },
      maxDuration,
    );
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Customer.io webhook enqueue failed", {
      eventId: parsed.data.event_id,
      error,
    });
    return apiError("INTERNAL", "Failed to accept webhook.", 500);
  }

  return NextResponse.json({ message: "Accepted." });
}
