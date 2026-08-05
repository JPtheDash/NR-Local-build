// A person reference as projected by the sync queries (author / host / guest).
export type PersonRef = {
  _id: string;
  name: string | null;
  slug: string | null;
};

export type Byline = {
  // The person's Sanity document _id; null for a custom-byline fallback.
  id: string | null;
  name: string;
  slug: string | null;
};

// Drops people without a display name — an unnamed reference is not a byline
// worth showing, and (having no name) carries no display value either.
export const peopleToBylines = (
  people: readonly PersonRef[] | null,
): Byline[] =>
  (people ?? []).flatMap((person) =>
    person.name
      ? [{ id: person._id, name: person.name, slug: person.slug }]
      : [],
  );

// Person _ids only; custom bylines (no _id) are display-only and never become a
// categorical author feature.
export const bylineAuthorIds = (bylines: readonly Byline[]): string[] =>
  bylines.flatMap((byline) => (byline.id ? [byline.id] : []));
