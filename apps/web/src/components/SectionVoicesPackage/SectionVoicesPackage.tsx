"use client";

import { useCallback, useReducer, useRef, useTransition } from "react";

import { AuthorContentPackage } from "@/components/AuthorContentPackage/AuthorContentPackage";
import type { AuthorContentPackageAuthor } from "@/components/AuthorContentPackage/author-content-package-types";
import { sectionVoicesReducer } from "@/components/SectionVoicesPackage/section-voices-state";
import { sectionAuthorsPageSchema } from "@/lib/section-authors/types";

export type SectionVoicesPackageProps = Readonly<{
  sectionId: string;
  label: string;
  searchPath: string;
  initialAuthors: AuthorContentPackageAuthor[];
  initialHasMore: boolean;
  /** Injectable for stories and tests; production fetches the API route. */
  fetchPage?: (sectionId: string, page: number) => Promise<Response>;
}>;

const requestPage = (sectionId: string, page: number) =>
  fetch(
    `/api/section-authors/${encodeURIComponent(sectionId)}?page=${String(page)}`,
  );

export const SectionVoicesPackage = ({
  sectionId,
  label,
  searchPath,
  initialAuthors,
  initialHasMore,
  fetchPage = requestPage,
}: SectionVoicesPackageProps) => {
  const [state, dispatch] = useReducer(sectionVoicesReducer, {
    authors: initialAuthors,
    // Page zero rendered on the server, so the first fetch continues from one.
    nextPage: 1,
    hasMore: initialHasMore,
  });
  const [isLoading, startTransition] = useTransition();

  // The carousel can fire its trigger again before the pending transition
  // re-renders; this keeps the in-flight page from being requested twice.
  const inFlightRef = useRef(false);

  const onLoadMore = useCallback(() => {
    if (inFlightRef.current || !state.hasMore) {
      return;
    }
    inFlightRef.current = true;
    const page = state.nextPage;

    startTransition(async () => {
      try {
        const response = await fetchPage(sectionId, page);
        if (!response.ok) {
          throw new Error(
            `Section authors request failed (${response.status})`,
          );
        }
        const data = sectionAuthorsPageSchema.parse(await response.json());
        dispatch({
          type: "loaded",
          authors: data.authors,
          page: data.page,
          hasMore: data.hasMore,
        });
      } catch (error) {
        // The reader keeps the authors already on screen, so surface the cause
        // rather than letting the carousel go quiet for no visible reason.
        // eslint-disable-next-line no-console -- the browser console is this app's only client-side error sink
        console.error("Loading more section authors failed", error);
        dispatch({ type: "failed" });
      } finally {
        inFlightRef.current = false;
      }
    });
  }, [fetchPage, sectionId, state.hasMore, state.nextPage]);

  return (
    <AuthorContentPackage
      authors={state.authors}
      data-testid="section-voices-package"
      hasMore={state.hasMore}
      isLoading={isLoading}
      label={label}
      onLoadMore={onLoadMore}
      searchPath={searchPath}
    />
  );
};

SectionVoicesPackage.displayName = "SectionVoicesPackage";
