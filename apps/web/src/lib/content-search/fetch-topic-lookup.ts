import { z } from "zod";

const searchTopicLookupSchema = z.object({
  _id: z.string().min(1),
  title: z.string().min(1),
  href: z.string().min(1),
});

const searchTopicsResponseSchema = z.object({
  topics: z.array(searchTopicLookupSchema),
});

export type SearchTopicLookup = z.infer<typeof searchTopicLookupSchema>;

/**
 * Resolves Algolia `topicIds` facet values to display data (title, page
 * link), keyed by id. Backs the search results page's recommended topics list.
 */
export async function fetchTopicLookup(
  ids: readonly string[],
  signal?: AbortSignal,
): Promise<Map<string, SearchTopicLookup>> {
  if (ids.length === 0) {
    return new Map();
  }
  const response = await fetch(
    `/api/content-search/topics?ids=${encodeURIComponent(ids.join(","))}`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(`Topic lookup failed (${response.status})`);
  }
  const { topics } = searchTopicsResponseSchema.parse(await response.json());
  return new Map(topics.map((topic) => [topic._id, topic]));
}
