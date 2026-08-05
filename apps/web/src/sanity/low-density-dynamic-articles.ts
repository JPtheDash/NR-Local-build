import { stegaClean } from "next-sanity";

import {
  LOW_DENSITY_DYNAMIC_ARTICLES_BY_REFS_QUERY,
  LOW_DENSITY_DYNAMIC_ARTICLES_BY_TAGS_QUERY,
} from "@nr/sanity/queries";

import { sanityFetch } from "@/sanity/live";
import type { LowDensityContentPackageData } from "@/sanity/map-low-density-content-package";
import { lowDensityDynamicSlotCount } from "@/sanity/map-low-density-content-package";

/** The filter values a package's backfill queries bind as params. */
export type LowDensityFilters = Readonly<{
  sectionRefs: string[];
  topicRefs: string[];
  taxonomyTagValues: string[];
  verticalVideoOnly: boolean;
}>;

export type LowDensityDynamicArticles = Awaited<
  ReturnType<typeof fetchLowDensityDynamicArticles>
>;

// A draft-mode fetch is stega-encoded, and taxonomy tag values are not on
// @sanity/client's encoding denylist — left encoded they match no article, so
// tag backfill silently empties in the Presentation tool.
function queryValues(
  values: readonly (string | null)[] | null | undefined,
): string[] {
  const cleaned = (values ?? []).flatMap((value) => {
    const queryValue = stegaClean(value ?? "").trim();
    return queryValue ? [queryValue] : [];
  });

  return [...new Set(cleaned)];
}

/**
 * The filter values a package's backfill needs, extracted outside
 * `fetchLowDensityDynamicArticles`' cache boundary so its key is these few ids
 * rather than every article field the package projection carries — the same
 * reason `highDensityFiltersBySlot` is resolved before its fetch.
 *
 * Returns null when the package needs no backfill: the editor filled every
 * slot, the variant takes no filters, or no filter is selected.
 */
export function lowDensityFilters(
  contentPackage: LowDensityContentPackageData,
): LowDensityFilters | null {
  if (lowDensityDynamicSlotCount(contentPackage) === 0) {
    return null;
  }

  const filters: LowDensityFilters = {
    sectionRefs: queryValues(contentPackage.visibleSectionRefs),
    topicRefs: queryValues(contentPackage.visibleTopicRefs),
    taxonomyTagValues: queryValues(contentPackage.taxonomyTagValues),
    verticalVideoOnly:
      stegaClean(contentPackage.packageVariant ?? "").trim() === "mediaCard",
  };

  const hasFilter =
    filters.sectionRefs.length > 0 ||
    filters.topicRefs.length > 0 ||
    filters.taxonomyTagValues.length > 0;

  return hasFilter ? filters : null;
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
 * A package's dynamic backfill articles, fetched with its own filter values
 * bound as query params. Two queries because tag values aren't references and
 * so can't share the ref-based query's `references()` filter.
 */
export async function fetchLowDensityDynamicArticles({
  sectionRefs,
  topicRefs,
  taxonomyTagValues,
  verticalVideoOnly,
}: LowDensityFilters) {
  "use cache: remote";

  const [byRefs, byTags] = await Promise.all([
    sectionRefs.length > 0 || topicRefs.length > 0
      ? sanityFetch({
          query: LOW_DENSITY_DYNAMIC_ARTICLES_BY_REFS_QUERY,
          params: { sectionRefs, topicRefs, verticalVideoOnly },
          perspective: "published",
          stega: false,
        }).then(({ data }) => data)
      : [],
    taxonomyTagValues.length > 0
      ? sanityFetch({
          query: LOW_DENSITY_DYNAMIC_ARTICLES_BY_TAGS_QUERY,
          params: { taxonomyTagValues, verticalVideoOnly },
          perspective: "published",
          stega: false,
        }).then(({ data }) => data)
      : [],
  ]);

  return dedupeById([...byRefs, ...byTags]);
}
