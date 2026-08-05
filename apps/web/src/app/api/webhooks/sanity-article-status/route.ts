import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { stripDraftsPrefix } from "@sanity-labs/workflow-kit/engine";

import { env } from "@/env";
import {
  enqueueMessageAndWake,
  sha256MessageId,
} from "@/lib/message-inbox/enqueue";
import { articleStatusWebhookSchema } from "@/lib/slack/webhook-payload";

export const maxDuration = 60;

const ok = (message: string) => NextResponse.json({ message });

export async function POST(request: NextRequest) {
  // Shares the Sanity webhook signing secret with /api/revalidate.
  const secret = env.SANITY_REVALIDATE_SECRET;
  const botToken = env.SLACK_BOT_TOKEN;
  if (!secret || !botToken) {
    return ok("Slack notifications are not configured.");
  }

  const { isValidSignature, body } = await parseBody<unknown>(
    request,
    secret,
    true,
  );
  if (!isValidSignature) {
    return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
  }

  const parsed = articleStatusWebhookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Bad Request" }, { status: 400 });
  }

  // Status and assignment only ever change on the draft (publish is a separate
  // action), so the published-document echo is ignored to avoid a double post.
  if (parsed.data.documentId === stripDraftsPrefix(parsed.data.documentId)) {
    return ok("Ignoring non-draft document.");
  }

  // Sanity's delivery only carries a webhook-config id, not a per-delivery
  // one, so identical payloads (the correct dedupe unit here) hash instead.
  const messageId = sha256MessageId(JSON.stringify(parsed.data));

  // The one remaining 500: a failed insert leans on Sanity's redelivery.
  try {
    await enqueueMessageAndWake(
      {
        source: "sanity-article-status",
        messageId,
        groupKey: parsed.data.documentId,
        payload: parsed.data,
      },
      maxDuration,
    );
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Sanity article-status webhook enqueue failed", {
      documentId: parsed.data.documentId,
      error,
    });
    return NextResponse.json(
      { message: "Failed to accept webhook." },
      { status: 500 },
    );
  }

  return ok("Accepted.");
}
