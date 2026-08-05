import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { z } from "zod";

import { env } from "@/env";
import type { AutosyncTransition } from "@/lib/apple-news/autosync";
import { runAppleNewsAutosync } from "@/lib/apple-news/autosync";

// Matches the projection documented in docs/apple-news.md; delta::operation()
// emits create/update/delete, so those are accepted alongside the normalized names.
const payloadSchema = z.object({
  _id: z.string().min(1),
  _type: z.string(),
  transition: z
    .enum(["create", "update", "publish", "unpublish", "delete"])
    .optional(),
  articleId: z.string().nullable().optional(),
});

const TRANSITION_BY_OPERATION: Record<
  NonNullable<z.infer<typeof payloadSchema>["transition"]>,
  AutosyncTransition
> = {
  create: "publish",
  update: "publish",
  publish: "publish",
  unpublish: "unpublish",
  delete: "delete",
};

export async function POST(request: NextRequest) {
  // Shares the Sanity webhook signing secret with /api/revalidate.
  const secret = env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ skipped: "webhook_secret_missing" });
  }
  const { isValidSignature, body } = await parseBody<unknown>(
    request,
    secret,
    true,
  );
  if (!isValidSignature) {
    return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
  }
  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ skipped: "invalid_payload" });
  }
  if (parsed.data._type !== "article") {
    return NextResponse.json({ skipped: "not_an_article" });
  }
  const result = await runAppleNewsAutosync({
    documentId: parsed.data._id,
    transition: TRANSITION_BY_OPERATION[parsed.data.transition ?? "publish"],
    storedArticleId: parsed.data.articleId ?? undefined,
  });
  return NextResponse.json(result);
}
