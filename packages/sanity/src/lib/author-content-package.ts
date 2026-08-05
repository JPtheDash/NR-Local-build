import { isRecord } from "@nr/shared/is-record";

export function featuredAuthorRefs(parent: unknown): string[] {
  if (!isRecord(parent) || !Array.isArray(parent.featuredAuthors)) {
    return [];
  }

  return parent.featuredAuthors.flatMap((item) =>
    isRecord(item) && typeof item._ref === "string" ? [item._ref] : [],
  );
}

export function validateFeaturedAuthor(
  value: unknown,
  parent: unknown,
): true | string {
  const ref =
    isRecord(value) && typeof value._ref === "string" ? value._ref : "";
  if (!ref) {
    return true;
  }

  return featuredAuthorRefs(parent).includes(ref)
    ? true
    : "Featured author must be one of the selected authors";
}

export function featuredAuthorFilter(context: Readonly<{ parent?: unknown }>) {
  return {
    filter: "_id in $ids",
    params: { ids: featuredAuthorRefs(context.parent) },
  };
}
