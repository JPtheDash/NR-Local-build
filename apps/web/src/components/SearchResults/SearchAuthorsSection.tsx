"use client";

import Link from "next/link";
import { useRefinementList } from "react-instantsearch";
import { useT } from "next-i18next/client";

import { Avatar } from "@/components/Avatar/Avatar";
import { Button } from "@/components/Button/Button";
import { Checkbox } from "@/components/ui/checkbox/checkbox";
import { Carousel } from "@/components/ui/carousel/carousel";
import {
  CarouselContent,
  CarouselControls,
  CarouselItem,
} from "@/components/ui/carousel/carousel-components";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import { Skeleton } from "@/components/ui/skeleton/skeleton";
import { useAuthorLookup } from "@/components/SearchResults/use-author-lookup";
import { cn } from "@/lib/cn";

const AUTHORS_PER_VIEW = 3;
// Width for exactly 3 equal cards per view, accounting for the 2 track gaps between them.
const AUTHOR_CARD_BASIS = "basis-[calc((100%-var(--spacing-8))/3)]";

// Placeholder cards while the facet loads, sized like the real cards so the
// section holds its height and the results below don't jump when authors land.
const SearchAuthorsSkeleton = ({ label }: { label: string }) => (
  <div
    className="flex w-full flex-col gap-5"
    data-testid="search-authors-skeleton"
  >
    <SectionHeader size="md" label={label} />
    <div className="flex gap-4">
      {Array.from({ length: AUTHORS_PER_VIEW }, (_, index) => (
        <div key={index} className={cn(AUTHOR_CARD_BASIS, "shrink-0")}>
          <div className="bg-bg-card-default flex h-full min-w-0 items-start gap-4 rounded-sm border border-transparent p-4">
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const SearchAuthorsSection = () => {
  const { t } = useT("content-listing");
  const { items, refine } = useRefinementList({
    // Facets on the stable person id, not the display name, so a person
    // rename doesn't require a reindex of every article they wrote.
    attribute: "authorIds",
    operator: "or",
    sortBy: ["count:desc", "name:asc"],
  });
  const authorsById = useAuthorLookup(items.map((item) => item.value));

  // SearchResultsFilters only mounts this component once the facet has
  // settled with at least one author, so an empty list here just means the
  // first search is still in flight.
  if (items.length === 0) {
    return <SearchAuthorsSkeleton label={t("authorsHeading")} />;
  }

  const showControls = items.length > AUTHORS_PER_VIEW;
  const header = (
    <div className="flex w-full items-center justify-between">
      <SectionHeader size="md" label={t("authorsHeading")} />
      {showControls && <CarouselControls />}
    </div>
  );

  return (
    <Carousel
      label={t("authorsHeading")}
      className="w-full gap-5"
      opts={{ slidesToScroll: AUTHORS_PER_VIEW, align: "start" }}
    >
      {header}
      <CarouselContent className="gap-4">
        {items.map((author, index) => {
          const isSelected = author.isRefined;
          const lookup = authorsById.get(author.value);
          const displayName = lookup?.name ?? author.label;
          return (
            <CarouselItem
              key={author.value}
              className={cn(AUTHOR_CARD_BASIS, "shrink-0")}
              slideIndex={index}
            >
              <div
                className={cn(
                  "bg-bg-card-default flex h-full min-w-0 items-start gap-4 rounded-sm p-4",
                  isSelected
                    ? "border-border-base-secondary border"
                    : "border border-transparent",
                )}
              >
                <Avatar
                  alt=""
                  className="shrink-0"
                  firstName={lookup?.firstName}
                  lastName={lookup?.lastName}
                  src={lookup?.image?.src}
                  size="lg"
                />
                <div className="flex min-w-0 flex-1 flex-col justify-center gap-3 self-stretch">
                  <div className="flex w-full items-center justify-between">
                    <p className="body-xs-regular-italic text-text-base-secondary">
                      {t("authorMatchingStories", { count: author.count })}
                    </p>
                    <Checkbox
                      variant="circular"
                      checked={isSelected}
                      onCheckedChange={() => refine(author.value)}
                      aria-label={displayName}
                    />
                  </div>
                  <p className="heading-2xs-regular">{displayName}</p>
                  {lookup?.href ? (
                    <Button variant="tertiary" size="sm" asChild>
                      <Link href={lookup.href}>{t("viewBio")}</Link>
                    </Button>
                  ) : (
                    <Button variant="tertiary" size="sm" disabled>
                      {t("viewBio")}
                    </Button>
                  )}
                </div>
              </div>
            </CarouselItem>
          );
        })}
      </CarouselContent>
    </Carousel>
  );
};

SearchAuthorsSection.displayName = "SearchAuthorsSection";
