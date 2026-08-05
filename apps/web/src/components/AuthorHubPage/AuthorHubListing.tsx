"use client";

import { useRef } from "react";
import type { ReactNode } from "react";
import { Configure, InstantSearch } from "react-instantsearch";
import { useT } from "next-i18next/client";

import { AuthorHubResults } from "@/components/AuthorHubPage/AuthorHubResults";
import { ContentListingSearchBox } from "@/components/ContentListing/ContentListingSearchBox";
import { ContentListingSkeleton } from "@/components/ContentListing/ContentListingSkeleton";
import { useSearchSession } from "@/components/ContentListing/use-search-session";
import { Dropdown } from "@/components/ui/dropdown/dropdown";
import { createApiSearchClient } from "@/lib/content-search/api-search-client";
import type { ContentSearchClient } from "@/lib/content-search/types";
import { authorListPageSchema } from "@/lib/content-search/types";

const AUTHORS_PER_PAGE = 10;
const AUTHORS_ENDPOINT = "/api/content-list/authors";
const INDEX_NAME = "author-hub";
const ALL_AUTHORS_VALUE = "all";

const parseAuthorListPage = (data: unknown) => authorListPageSchema.parse(data);

const createAuthorSearchClient = (endpoint: string): ContentSearchClient =>
  createApiSearchClient(endpoint, parseAuthorListPage);

// The filter has no other options yet, so selecting its only value changes
// nothing.
const keepAllAuthors = () => {};

export type AuthorHubListingProps = Readonly<{
  /** Injectable for stories/tests; production uses the API-route adapter. */
  createSearchClient?: (endpoint: string) => ContentSearchClient;
  /** Rendered inside the list after the sixth row — the mobile ad slot. */
  inlineSlot?: ReactNode;
}>;

export const AuthorHubListing = ({
  createSearchClient = createAuthorSearchClient,
  inlineSlot,
}: AuthorHubListingProps) => {
  const { t } = useT("author-hub");
  const session = useSearchSession();
  const searchClientRef = useRef<ContentSearchClient | null>(null);

  if (session == null) {
    return (
      <section className="flex flex-col gap-6">
        <ContentListingSkeleton />
      </section>
    );
  }

  searchClientRef.current ??= createSearchClient(AUTHORS_ENDPOINT);
  // eslint-disable-next-line react-hooks/refs -- written exactly once, so this render-time read is stable
  const searchClient = searchClientRef.current;

  return (
    <InstantSearch
      key={session.epoch}
      searchClient={searchClient}
      indexName={INDEX_NAME}
      initialUiState={{
        [INDEX_NAME]: { query: session.initialQuery },
      }}
      future={{ preserveSharedStateOnUnmount: true }}
    >
      <Configure hitsPerPage={AUTHORS_PER_PAGE} />
      <section className="flex flex-col gap-6" data-testid="author-hub-listing">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <ContentListingSearchBox label={t("searchLabel")} />
          <Dropdown
            className="md:w-auto md:shrink-0"
            label={t("filterLabel")}
            onValueChange={keepAllAuthors}
            options={[{ value: ALL_AUTHORS_VALUE, label: t("allAuthors") }]}
            value={ALL_AUTHORS_VALUE}
          />
        </div>
        <AuthorHubResults inlineSlot={inlineSlot} />
      </section>
    </InstantSearch>
  );
};

AuthorHubListing.displayName = "AuthorHubListing";
