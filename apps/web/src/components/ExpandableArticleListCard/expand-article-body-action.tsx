"use server";

import { auth } from "@clerk/nextjs/server";
import { z } from "zod";

import type { ReactNode } from "react";

import { isArticleLocked } from "@/components/ArticlePage/is-article-locked";
import { ExpandedArticleBody } from "@/components/ExpandableArticleListCard/ExpandedArticleBody";
import {
  getEntitlements,
  normalizeEntitlementCodeSet,
  parseEntitlementSessionClaims,
} from "@/lib/entitlements";
import { getArticleExpandedBody } from "@/sanity/get-article-expanded-body";

const articleIdSchema = z.string().min(1).max(200);

/**
 * Serves a story row's inline expansion. The paywall decision runs here, per
 * request, against the viewer's real session — the client only ever receives
 * the already-gated render, never the raw body plus a flag.
 */
export async function expandArticleBodyAction(
  rawArticleId: string,
): Promise<ReactNode | null> {
  const articleId = articleIdSchema.parse(rawArticleId);

  const article = await getArticleExpandedBody(articleId);
  if (!article?.bodyCopy) {
    return null;
  }

  const locked =
    article.accessLevel?.entitlementCode != null &&
    isArticleLocked(article.accessLevel, await viewerEntitlementCodeSet());

  return <ExpandedArticleBody article={article} locked={locked} />;
}

async function viewerEntitlementCodeSet(): Promise<string> {
  const { isAuthenticated, userId, sessionClaims } = await auth();
  const claims = parseEntitlementSessionClaims(sessionClaims);
  const now = Math.floor(Date.now() / 1000);

  if (!isAuthenticated || userId == null) {
    return normalizeEntitlementCodeSet(claims.ents, now);
  }

  // Heals a stale lease from Recurly so a fresh subscriber isn't shown the
  // teaser for the lease window after subscribing.
  const { ents } = await getEntitlements(userId, claims);
  return normalizeEntitlementCodeSet(ents, now);
}
