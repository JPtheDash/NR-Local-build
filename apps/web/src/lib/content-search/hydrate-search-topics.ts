import { cacheLife } from "next/cache";

import { TOPICS_BY_IDS_QUERY } from "@nr/sanity/queries";
import { stegaClean } from "next-sanity";

import { sanityFetch } from "@/sanity/live";

export type SearchTopicLookup = {
  _id: string;
  title: string;
  href: string;
};

/** Resolves Algolia `topicIds` facet values to display data for the search UI. */
export async function hydrateSearchTopics(
  ids: readonly string[],
): Promise<SearchTopicLookup[]> {
  "use cache: remote";
  cacheLife("minutes");

  if (ids.length === 0) {
    return [];
  }
  const { data } = await sanityFetch({
    query: TOPICS_BY_IDS_QUERY,
    params: { ids: [...ids] },
    perspective: "published",
    stega: false,
  });
  const byId = new Map(data.map((topic) => [topic._id, topic]));
  return ids.flatMap((id) => {
    const topic = byId.get(id);
    const title = stegaClean(topic?.title ?? "").trim();
    const slug = stegaClean(topic?.slug ?? "").trim();
    if (!topic || !title || !slug) {
      return [];
    }
    return [{ _id: topic._id, title, href: `/topics/${slug}` }];
  });
}
