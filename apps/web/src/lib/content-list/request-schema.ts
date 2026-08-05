import { z } from "zod";

// The query string every content-list route accepts, mirroring the search
// state createApiSearchClient sends. Values arrive as strings, so the numeric
// fields coerce.
export const CONTENT_LIST_SORTS = ["newest", "oldest"] as const;

export type ContentListSort = (typeof CONTENT_LIST_SORTS)[number];

export const contentListRequestSchema = z.object({
  query: z.string().max(200).default(""),
  page: z.coerce.number().int().min(0).max(500).default(0),
  hitsPerPage: z.coerce.number().int().min(1).max(100).default(40),
  recommId: z.string().min(1).max(300).optional(),
  sort: z.enum(CONTENT_LIST_SORTS).default("newest"),
});

export type ContentListRequest = z.infer<typeof contentListRequestSchema>;

/** Parses a content-list route's query string into a validated request. */
export const parseContentListSearchParams = (searchParams: URLSearchParams) =>
  contentListRequestSchema.safeParse(Object.fromEntries(searchParams));
