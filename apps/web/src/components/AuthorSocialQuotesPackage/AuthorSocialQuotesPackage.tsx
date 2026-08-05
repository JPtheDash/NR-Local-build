"use client";

import { useId } from "react";
import { useT } from "next-i18next/client";

import { QuoteCard } from "@/components/QuoteCard/QuoteCard";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import type { SectionHeaderHeadingTag } from "@/components/SectionHeader/SectionHeader";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import type { ImageProps } from "@/components/Image/Image";
import { GridSpacerRow } from "@/components/ui/spacer/grid-spacer-row";
import { cn } from "@/lib/cn";
import type { LinkProps } from "next/link";

export type AuthorSocialQuote = Readonly<{
  id: string;
  quote: string;
  quoteAuthor: string;
  articleTitle: string;
  articleAuthors: BylineAuthor[];
  image?: ImageProps;
  link: LinkProps;
}>;

export type AuthorSocialQuotesPackageProps = Readonly<{
  className?: string;
  headingAs?: SectionHeaderHeadingTag;
  id?: string;
  label: string;
  quotes: AuthorSocialQuote[];
}>;

export const AuthorSocialQuotesPackage = ({
  className,
  headingAs = "h2",
  id,
  label,
  quotes,
}: AuthorSocialQuotesPackageProps) => {
  const headingId = useId();
  const { t } = useT("byline");

  if (quotes.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn("grid-standard bg-bg-base-primary", className)}
      data-testid="author-social-quotes-root"
      id={id}
    >
      <GridSpacerRow />
      <div className="col-span-4 flex w-full min-w-0 flex-col gap-6 md:col-span-12">
        <SectionHeader
          headingAs={headingAs}
          headingId={headingId}
          label={label}
          size="md"
        />
        <ul
          className={cn(
            "m-0 flex list-none gap-4 overflow-x-auto p-0",
            "snap-x snap-mandatory scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
            "lg:grid lg:snap-none lg:grid-cols-4 lg:gap-9 lg:overflow-visible",
          )}
          role="list"
        >
          {quotes.map((quote) => (
            <li
              className="w-74 shrink-0 snap-start lg:w-auto lg:snap-none"
              key={quote.id}
            >
              <QuoteCard
                articleAuthors={quote.articleAuthors}
                articleTitle={quote.articleTitle}
                bylineIntro={t("by")}
                className="h-full"
                image={quote.image}
                link={quote.link}
                quote={quote.quote}
                quoteAuthor={quote.quoteAuthor}
                size="sm"
              />
            </li>
          ))}
        </ul>
      </div>
      <GridSpacerRow />
    </section>
  );
};

AuthorSocialQuotesPackage.displayName = "AuthorSocialQuotesPackage";
