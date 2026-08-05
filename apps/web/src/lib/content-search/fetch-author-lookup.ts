import { z } from "zod";

import { contentHitImageSchema } from "@/lib/content-search/types";

const searchAuthorLookupSchema = z.object({
  _id: z.string().min(1),
  name: z.string().min(1),
  href: z.string().min(1),
  firstName: z.string(),
  lastName: z.string(),
  image: contentHitImageSchema.optional(),
});

const searchAuthorsResponseSchema = z.object({
  authors: z.array(searchAuthorLookupSchema),
});

export type SearchAuthorLookup = z.infer<typeof searchAuthorLookupSchema>;

/**
 * Resolves Algolia `authorIds` facet values to display data (name, avatar,
 * bio link), keyed by id. Shared by the author filter dropdown, the authors
 * carousel, and the search client's own hit-to-byline mapping.
 */
export async function fetchAuthorLookup(
  ids: readonly string[],
  signal?: AbortSignal,
): Promise<Map<string, SearchAuthorLookup>> {
  if (ids.length === 0) {
    return new Map();
  }
  const response = await fetch(
    `/api/content-search/authors?ids=${encodeURIComponent(ids.join(","))}`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(`Author lookup failed (${response.status})`);
  }
  const { authors } = searchAuthorsResponseSchema.parse(await response.json());
  return new Map(authors.map((author) => [author._id, author]));
}
