import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { apiError } from "@/lib/api/error";
import {
  enqueueMessageAndWake,
  sha256MessageId,
} from "@/lib/message-inbox/enqueue";
import {
  getRecurlyWebhookKey,
  isRecurlyConfigured,
} from "@/lib/recurly/client";
import { verifyRecurlyWebhook } from "@/lib/recurly/webhook-auth";
import {
  classifyWebhookEvent,
  recurlyWebhookPayloadSchema,
} from "@/lib/recurly/webhook-handler";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const webhookKey = getRecurlyWebhookKey();
  if (webhookKey == null) {
    return apiError("INTERNAL", "Webhook verification is not configured.", 503);
  }

  const rawBody = await request.text();
  if (!verifyRecurlyWebhook(request, webhookKey, rawBody)) {
    return apiError("WEBHOOK_INVALID", "Invalid webhook signature.", 401);
  }

  if (!isRecurlyConfigured()) {
    return NextResponse.json(
      { message: "Recurly is not configured." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return apiError("VALIDATION_ERROR", "Invalid webhook payload.", 400);
  }

  const parsed = recurlyWebhookPayloadSchema.safeParse(body);
  if (!parsed.success) {
    // eslint-disable-next-line no-console
    console.info("Recurly webhook payload failed schema validation", {
      issues: parsed.error.issues,
    });
    return NextResponse.json({ ok: true });
  }

  if (classifyWebhookEvent(parsed.data) === "unknown") {
    // eslint-disable-next-line no-console
    console.info("Recurly webhook ignored", {
      webhookId: parsed.data.id,
      objectType: parsed.data.object_type,
      eventType: parsed.data.event_type,
    });
    return NextResponse.json({ ok: true });
  }

  const messageId = parsed.data.id ?? sha256MessageId(rawBody);
  const groupKey =
    parsed.data.account_code ??
    parsed.data.uuid ??
    (parsed.data.invoice_number == null
      ? undefined
      : String(parsed.data.invoice_number)) ??
    messageId;

  // The one remaining 500: a failed insert leans on Recurly's redelivery.
  try {
    await enqueueMessageAndWake(
      {
        source: "recurly",
        messageId,
        groupKey,
        payload: parsed.data,
      },
      maxDuration,
    );
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Recurly webhook enqueue failed", {
      webhookId: parsed.data.id,
      error,
    });
    return apiError("INTERNAL", "Failed to accept webhook.", 500);
  }

  return NextResponse.json({ ok: true });
}
