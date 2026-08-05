import type { AuthorContentPackageAuthor } from "@/components/AuthorContentPackage/author-content-package-types";

export type SectionVoicesState = Readonly<{
  authors: AuthorContentPackageAuthor[];
  nextPage: number;
  hasMore: boolean;
}>;

export type SectionVoicesAction =
  | {
      type: "loaded";
      authors: readonly AuthorContentPackageAuthor[];
      page: number;
      hasMore: boolean;
    }
  | { type: "failed" };

const appendUnseen = (
  current: readonly AuthorContentPackageAuthor[],
  incoming: readonly AuthorContentPackageAuthor[],
): AuthorContentPackageAuthor[] => {
  const seen = new Set(current.map((author) => author.id));
  return [
    ...current,
    ...incoming.filter((author) => {
      if (seen.has(author.id)) {
        return false;
      }
      seen.add(author.id);
      return true;
    }),
  ];
};

/**
 * A page walks the section's articles, so it can carry authors already on
 * screen — or none at all when one writer dominates the window. Appending only
 * the unseen ones keeps the carousel free of repeats while `hasMore` keeps it
 * asking for the next page.
 *
 * A failed page stops the carousel asking rather than blanking it: the reader
 * keeps every author already loaded.
 */
export const sectionVoicesReducer = (
  state: SectionVoicesState,
  action: SectionVoicesAction,
): SectionVoicesState => {
  switch (action.type) {
    case "loaded":
      return {
        authors: appendUnseen(state.authors, action.authors),
        nextPage: action.page + 1,
        hasMore: action.hasMore,
      };
    case "failed":
      return { ...state, hasMore: false };
    default:
      return state;
  }
};
