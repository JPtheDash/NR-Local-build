import { deleteArticle, indexArticle } from "@nr/algolia/writes";
import { NextResponse } from "next/server";

import { env } from "@/env";
import { getCachedArticle, resolveDoc } from "@/lib/cdp/cached-content";
import { withContentRelay } from "@/lib/cdp/with-content-relay";

import { isSearchable, mapArticle } from "@nr/algolia/map-article";

const isAlgoliaConfigured = () =>
  Boolean(env.ALGOLIA_APP_ID && env.ALGOLIA_WRITE_KEY);

const resolveArticleDoc = (
  id: string,
  _cmsContentType: string,
  updatedAt: string,
) => resolveDoc(id, updatedAt, getCachedArticle);

export const POST = withContentRelay(
  {
    isConfigured: isAlgoliaConfigured,
    contentTypes: ["article"],
    resolve: resolveArticleDoc,
    onError: (error, { id: articleId, operation }) => {
      // eslint-disable-next-line no-console
      console.error("Algolia relay failed", { articleId, operation, error });
      return NextResponse.json({ message: "Sync failed" }, { status: 500 });
    },
  },
  async (event) => {
    const articleId = event.id;

    if (event.operation === "delete") {
      await deleteArticle(articleId, env.NEXT_PUBLIC_SANITY_DATASET);
      return NextResponse.json({ message: "Deleted", articleId });
    }

    if (!event.doc || !isSearchable(event.doc)) {
      await deleteArticle(articleId, env.NEXT_PUBLIC_SANITY_DATASET);
      return NextResponse.json({ message: "Removed", articleId });
    }

    await indexArticle(mapArticle(event.doc), env.NEXT_PUBLIC_SANITY_DATASET);
    return NextResponse.json({ message: "Synced", articleId });
  },
);
