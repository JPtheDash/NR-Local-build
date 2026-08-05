import { stegaClean } from "next-sanity";

import {
  DYNAMIC_SLOT_ARTICLES_BY_REFS_QUERY,
  DYNAMIC_SLOT_ARTICLES_BY_TAGS_QUERY,
} from "@nr/sanity/queries";

import { sanityFetch } from "@/sanity/live";
import type {
  HighDensityData,
  HighDensityDynamicArticlesBySlot,
  HighDensitySlot,
  HighDensitySlotKey,
} from "@/sanity/map-high-density-content-package";
import { isCardListSlot } from "@/sanity/map-high-density-content-package";

/** The filter values one slot's backfill queries bind as params. */
export type HighDensitySlotFilters = Readonly<{
  sectionRefs: string[];
  topicRefs: string[];
  taxonomyTagValues: string[];
}>;

export type HighDensityFiltersBySlot = Readonly<
  Record<HighDensitySlotKey, HighDensitySlotFilters>
>;

const emptyFilters: HighDensitySlotFilters = {
  sectionRefs: [],
  topicRefs: [],
  taxonomyTagValues: [],
};

// A draft-mode home page fetch is stega-encoded, and taxonomy tag values are
// not on @sanity/client's encoding denylist — left encoded they match no
// article, so tag backfill silently empties in the Presentation tool.
function queryValues(
  values: readonly (string | null)[] | null | undefined,
): string[] {
  const cleaned = (values ?? []).flatMap((value) => {
    const queryValue = stegaClean(value ?? "").trim();
    return queryValue ? [queryValue] : [];
  });

  return [...new Set(cleaned)];
}

// Only card-list slots consume backfill articles; resolveSlot discards
// anything fetched for a video slot or one with no slot type set.
function slotFilters(
  slot: HighDensitySlot | null | undefined,
): HighDensitySlotFilters {
  if (!slot || !isCardListSlot(slot)) {
    return emptyFilters;
  }

  return {
    sectionRefs: queryValues(slot.visibleSectionRefs),
    topicRefs: queryValues(slot.visibleTopicRefs),
    taxonomyTagValues: queryValues(slot.taxonomyTagValues),
  };
}

/**
 * The filter values each slot's backfill needs, extracted outside
 * `fetchHighDensityDynamicArticles`' cache boundary so its key is these few
 * ids rather than every article field the package projection carries — the
 * same reason `featuredAuthorIds` is resolved before the author fetch.
 */
export function highDensityFiltersBySlot(
  contentPackage: HighDensityData,
): HighDensityFiltersBySlot {
  return {
    primarySlot: slotFilters(contentPackage.primarySlot),
    secondarySlot: slotFilters(contentPackage.secondarySlot),
    tertiarySlot: slotFilters(contentPackage.tertiarySlot),
    quaternarySlot: slotFilters(contentPackage.quaternarySlot),
  };
}

function dedupeById<Article extends { _id: string }>(
  articles: readonly Article[],
): Article[] {
  const seen = new Set<string>();
  return articles.filter((article) => {
    if (seen.has(article._id)) {
      return false;
    }
    seen.add(article._id);
    return true;
  });
}

/**
 * Two queries because tag values aren't references and so can't share the
 * ref-based query's `references()` filter.
 */
async function fetchSlotDynamicArticles({
  sectionRefs,
  topicRefs,
  taxonomyTagValues,
}: HighDensitySlotFilters) {
  const [byRefs, byTags] = await Promise.all([
    sectionRefs.length > 0 || topicRefs.length > 0
      ? sanityFetch({
          query: DYNAMIC_SLOT_ARTICLES_BY_REFS_QUERY,
          params: { sectionRefs, topicRefs },
          perspective: "published",
          stega: false,
        }).then(({ data }) => data)
      : [],
    taxonomyTagValues.length > 0
      ? sanityFetch({
          query: DYNAMIC_SLOT_ARTICLES_BY_TAGS_QUERY,
          params: { taxonomyTagValues },
          perspective: "published",
          stega: false,
        }).then(({ data }) => data)
      : [],
  ]);

  return dedupeById([...byRefs, ...byTags]);
}

/**
 * Each slot's dynamic backfill articles, fetched with the slot's own filter
 * values bound as query params — see DYNAMIC_SLOT_ARTICLES_BY_REFS_QUERY and
 * DYNAMIC_SLOT_ARTICLES_BY_TAGS_QUERY.
 *
 * Cached per package, not per slot: per-slot entries would mean four parallel
 * remote-cache fills during prerender, which is what blew Next's 50s
 * cache-fill budget on Vercel for the author packages (USE_CACHE_TIMEOUT).
 */
export async function fetchHighDensityDynamicArticles(
  filtersBySlot: HighDensityFiltersBySlot,
): Promise<HighDensityDynamicArticlesBySlot> {
  "use cache: remote";

  const [primarySlot, secondarySlot, tertiarySlot, quaternarySlot] =
    await Promise.all([
      fetchSlotDynamicArticles(filtersBySlot.primarySlot),
      fetchSlotDynamicArticles(filtersBySlot.secondarySlot),
      fetchSlotDynamicArticles(filtersBySlot.tertiarySlot),
      fetchSlotDynamicArticles(filtersBySlot.quaternarySlot),
    ]);

  return { primarySlot, secondarySlot, tertiarySlot, quaternarySlot };
}
