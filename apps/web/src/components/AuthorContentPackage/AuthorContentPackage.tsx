import type { ComponentProps } from "react";
import { useId } from "react";

import { AuthorContentPackageCarousel } from "@/components/AuthorContentPackage/AuthorContentPackageCarousel";
import type { AuthorContentPackageAuthor } from "@/components/AuthorContentPackage/author-content-package-types";
import type { SectionHeaderHeadingTag } from "@/components/SectionHeader/SectionHeader";
import { cn } from "@/lib/cn";

type AuthorContentPackageProps = Readonly<
  Omit<ComponentProps<"section">, "children"> & {
    "data-testid"?: string;
    authors: AuthorContentPackageAuthor[];
    featuredAuthorIndex?: number;
    hasMore?: boolean;
    headingAs?: SectionHeaderHeadingTag;
    isLoading?: boolean;
    label: string;
    onLoadMore?: (count: number) => void;
    searchPath: string;
  }
>;

export const AuthorContentPackage = ({
  authors,
  className,
  "data-testid": dataTestId,
  featuredAuthorIndex,
  hasMore = false,
  headingAs = "h2",
  id,
  isLoading = false,
  label,
  onLoadMore,
  searchPath,
}: AuthorContentPackageProps) => {
  const headingId = useId();

  if (authors.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "bg-bg-base-secondary w-full min-w-0 py-16 md:py-20",
        className,
      )}
      data-testid={dataTestId}
      id={id}
    >
      <AuthorContentPackageCarousel
        authors={authors}
        featuredAuthorIndex={featuredAuthorIndex}
        hasMore={hasMore}
        headingAs={headingAs}
        headingId={headingId}
        isLoading={isLoading}
        label={label}
        onLoadMore={onLoadMore}
        searchPath={searchPath}
      />
    </section>
  );
};

AuthorContentPackage.displayName = "AuthorContentPackage";
