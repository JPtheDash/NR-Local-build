import type { PERSON_SYNC_QUERY_RESULT } from "@nr/sanity/types";
import { buildAuthorPath } from "@nr/sanity/lib/urls/build-author-path";

import { emptyItemValues } from "./item-values";
import type { ItemValues } from "./item-values";

export type PersonSync = NonNullable<PERSON_SYNC_QUERY_RESULT>;

export const mapPersonToItemValues = (person: PersonSync): ItemValues => ({
  ...emptyItemValues(),
  cmsContentType: "person",
  title: person.title,
  url: buildAuthorPath(person.slug),
  image: person.imageUrl,
  summaryDek: person.summaryDek,
  bodyText: person.bodyText,
  personRole: person.personRole,
  // People carry no publication date, so recency ranks on creation time.
  published: person._createdAt,
  active: true,
  updatedAt: person._updatedAt,
});
