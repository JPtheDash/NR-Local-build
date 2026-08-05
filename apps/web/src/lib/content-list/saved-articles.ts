import { after } from "next/server";

import { env } from "@/env";
import { fetchArticleHitsByIds } from "@/lib/content-list/articles-by-ids";
import type { ContentListPageOptions } from "@/lib/content-list/list-paging";
import type { ContentHit, ContentListPage } from "@/lib/content-search/types";
import { DatabaseNotConfiguredError } from "@/lib/db/db";
import { dbStore } from "@/lib/db/store";
import { invalidateFollowState } from "@/lib/follows/state";

// Upper bound on how many saved articles one user's search covers; keeps the
// id set passed to GROQ bounded.
const SAVED_ARTICLES_SCAN_CAP = 2000;

type SavedArticlesPageOptions = ContentListPageOptions &
  Readonly<{ userId: string }>;

const withSavedAt = (
  hits: ContentHit[],
  savedAtById: ReadonlyMap<string, string>,
): ContentHit[] =>
  hits.map((hit) => ({ ...hit, savedAt: savedAtById.get(hit.objectID) }));

// Saved ids whose article no longer resolves (deleted or unpublished in the
// CMS) are pruned after the response streams, so they stop occupying page
// slots on the next load.
const pruneMissingSaves = (userId: string, missingIds: string[]): void => {
  if (missingIds.length === 0) {
    return;
  }
  after(async () => {
    try {
      await dbStore.follows.deleteByUserAndTargetIds(
        userId,
        "article",
        missingIds,
      );
      await invalidateFollowState(userId);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Pruning missing saved articles failed.", error);
    }
  });
};

/**
 * One page of the user's saved articles (follows with targetType "article"),
 * newest-saved first. Re-saving an article re-inserts the follow row, so the
 * follow createdAt is always the latest save date.
 *
 * Throws `DatabaseNotConfiguredError` when the deployment has no database.
 */
export async function fetchSavedArticlesPage({
  userId,
  query,
  page,
  hitsPerPage,
}: SavedArticlesPageOptions): Promise<ContentListPage> {
  if (env.DATABASE_URL == null) {
    throw new DatabaseNotConfiguredError();
  }

  const start = page * hitsPerPage;

  if (query === "") {
    const [follows, total] = await Promise.all([
      dbStore.follows.listByUserAndType(userId, "article", hitsPerPage, start),
      dbStore.follows.countByUserAndType(userId, "article"),
    ]);
    const savedAtById = new Map(
      follows.map((row) => [row.targetId, row.createdAt.toISOString()]),
    );
    const pageIds = follows.map((row) => row.targetId);
    const hits = await fetchArticleHitsByIds({ ids: pageIds });

    const hydratedIds = new Set(hits.map((hit) => hit.objectID));
    pruneMissingSaves(
      userId,
      pageIds.filter((id) => !hydratedIds.has(id)),
    );

    return {
      hits: withSavedAt(hits, savedAtById),
      page,
      nbPages: Math.max(1, Math.ceil(total / hitsPerPage)),
      nbHits: total,
      hitsPerPage,
    };
  }

  // Searching filters in Sanity, so the whole saved set is hydrated before
  // paging — bounded by the scan cap above.
  const follows = await dbStore.follows.listByUserAndType(
    userId,
    "article",
    SAVED_ARTICLES_SCAN_CAP,
  );
  const savedAtById = new Map(
    follows.map((row) => [row.targetId, row.createdAt.toISOString()]),
  );
  const filteredHits = await fetchArticleHitsByIds({
    ids: follows.map((row) => row.targetId),
    query,
  });
  return {
    hits: withSavedAt(
      filteredHits.slice(start, start + hitsPerPage),
      savedAtById,
    ),
    page,
    nbPages: Math.max(1, Math.ceil(filteredHits.length / hitsPerPage)),
    nbHits: filteredHits.length,
    hitsPerPage,
  };
}
