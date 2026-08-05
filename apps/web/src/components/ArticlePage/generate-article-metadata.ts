import type { Metadata } from "next";

import { env } from "@/env";
import { getRequestFetchOptions } from "@/sanity/live";

import { buildArticlePageMetadata } from "./article-page-metadata";
import { getArticleForRoute } from "./get-article-for-route";

export async function generateArticleMetadata(slug: string): Promise<Metadata> {
  if (env.NEXT_PUBLIC_SITE_URL == null) {
    return {};
  }
  const siteUrl = new URL(env.NEXT_PUBLIC_SITE_URL);

  const { perspective } = await getRequestFetchOptions();
  const article = await getArticleForRoute(slug, perspective, false);
  if (!article) {
    return {};
  }

  return buildArticlePageMetadata(article, siteUrl);
}
