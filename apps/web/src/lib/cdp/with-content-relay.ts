import type { CmsContentType } from "@nr/recombee/content-types";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { isDraftId } from "@sanity/client/csm";

import { env } from "@/env";
import { bustCachedContent } from "@/lib/cdp/cached-content";
import { contentChangedEnvelopeSchema } from "@/lib/cdp/content-changed-schema";
import { checkRelayDelivery } from "@/lib/cdp/relay-guard";

export type ContentRelayEvent<TDoc> =
  | { operation: "delete"; id: string; cmsContentType: CmsContentType }
  | {
      operation: "upsert";
      id: string;
      cmsContentType: CmsContentType;
      doc: TDoc | null;
    };

export type ContentRelayErrorContext = {
  id: string;
  cmsContentType: CmsContentType;
  operation: "upsert" | "delete";
};

export type ContentRelayOptions<TDoc> = {
  isConfigured: () => boolean;
  // Restricts which cmsContentType values this relay handles; others
  // short-circuit to "Ignored" before resolve() is ever called. Omit to
  // accept all content types.
  contentTypes?: readonly CmsContentType[];
  resolve: (
    id: string,
    cmsContentType: CmsContentType,
    updatedAt: string,
  ) => Promise<TDoc | null>;
  onError: (error: unknown, context: ContentRelayErrorContext) => NextResponse;
};

export function withContentRelay<TDoc>(
  { isConfigured, contentTypes, resolve, onError }: ContentRelayOptions<TDoc>,
  handle: (event: ContentRelayEvent<TDoc>) => Promise<NextResponse>,
) {
  return async function POST(request: NextRequest): Promise<NextResponse> {
    const guard = checkRelayDelivery(
      request,
      env.CDP_CONTENT_RELAY_SECRET,
      isConfigured,
    );
    if (!guard.ok) {
      return guard.response;
    }

    const parsed = contentChangedEnvelopeSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!parsed.success) {
      return NextResponse.json({ message: "Bad Request" }, { status: 400 });
    }

    const { id, cmsContentType, operation, updatedAt } = parsed.data;
    if (
      isDraftId(id) ||
      (contentTypes && !contentTypes.includes(cmsContentType))
    ) {
      return NextResponse.json({ message: "Ignored" });
    }

    try {
      if (operation === "delete") {
        bustCachedContent(id);
        return await handle({ operation: "delete", id, cmsContentType });
      }

      const doc = await resolve(id, cmsContentType, updatedAt);
      return await handle({ operation: "upsert", id, cmsContentType, doc });
    } catch (error: unknown) {
      return onError(error, { id, cmsContentType, operation });
    }
  };
}
