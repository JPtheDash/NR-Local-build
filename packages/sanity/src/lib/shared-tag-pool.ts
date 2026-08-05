import type { SanityClient } from "sanity";

export const SHARED_TAG_DOCUMENT_TYPES = ["article"] as const;

export const SHARED_TAG_POOL_QUERY = `
  *[_type in $documentTypes && defined(tags)].tags[]{
    label,
    value
  }
`;

export const SHARED_TAG_POOL_PARAMS = {
  documentTypes: SHARED_TAG_DOCUMENT_TYPES,
} as const;

export type TagOption = Readonly<{
  label: string;
  value: string;
}>;

export const dedupeTags = (tags: readonly TagOption[]): TagOption[] => {
  const seen = new Set<string>();
  return tags.flatMap((tag) => {
    if (!tag.label || !tag.value || seen.has(tag.value)) {
      return [];
    }
    seen.add(tag.value);
    return [tag];
  });
};

export const fetchSharedTagPool = (
  client: SanityClient,
): Promise<TagOption[]> =>
  client
    .fetch<TagOption[]>(SHARED_TAG_POOL_QUERY, SHARED_TAG_POOL_PARAMS)
    .then((tags) => dedupeTags(tags ?? []));
