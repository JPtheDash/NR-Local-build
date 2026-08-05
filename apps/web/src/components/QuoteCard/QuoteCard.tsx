import type { ComponentProps } from "react";

import {
  quoteArticleRowVariants,
  quoteTextVariants,
} from "@/components/QuoteCard/quote-card-variants";
import type { QuoteCardSize } from "@/components/QuoteCard/quote-card-variants";
import { Byline } from "@/components/ui/byline/byline";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import { Separator } from "@/components/ui/separator/separator";
import { Image } from "@/components/Image/Image";
import type { ImageProps } from "@/components/Image/Image";
import { cn } from "@/lib/cn";
import type { LinkProps } from "next/link";
import Link from "next/link";

const defaultQuoteCardSize: QuoteCardSize = "md";

type QuoteCardProps = Readonly<
  Omit<ComponentProps<"article">, "children"> & {
    size?: QuoteCardSize;
    quote: string;
    quoteAuthor: string;
    articleTitle: string;
    articleAuthors: BylineAuthor[];
    bylineIntro?: string;
    image?: ImageProps;
    link: LinkProps;
  }
>;

type QuoteArticleSectionProps = Readonly<{
  size: QuoteCardSize;
  articleTitle: string;
  articleAuthors: BylineAuthor[];
  bylineIntro?: string;
  image?: ImageProps;
  link: LinkProps;
}>;

function QuoteArticleSection({
  size,
  articleTitle,
  articleAuthors,
  bylineIntro,
  image,
  link,
}: QuoteArticleSectionProps) {
  const showImage = size === "sm" && image;

  return (
    <div className={quoteArticleRowVariants({ size })}>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
        <h3 className="heading-2xs-regular">
          <Link
            {...link}
            className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--colors-border-focus-outer)"
          >
            {articleTitle}
          </Link>
        </h3>
        <Byline
          authors={articleAuthors}
          intro={bylineIntro}
          renderLinks={true}
        />
      </div>
      {showImage ? (
        <Image
          {...image}
          alt=""
          className={cn(
            "aspect-square w-20 shrink-0 rounded-sm object-cover object-bottom",
            image.className,
          )}
        />
      ) : null}
    </div>
  );
}

export const QuoteCard = ({
  className,
  size = defaultQuoteCardSize,
  quote,
  quoteAuthor,
  articleTitle,
  articleAuthors,
  bylineIntro,
  image,
  link,
  ref,
  ...rest
}: QuoteCardProps) => {
  const resolvedSize = size ?? defaultQuoteCardSize;

  return (
    <article
      ref={ref}
      className={cn(
        "bg-bg-card-default flex w-full flex-col items-start gap-6 rounded-sm p-6",
        className,
      )}
      data-testid="quote-card-root"
      {...rest}
    >
      <blockquote className="flex w-full flex-col items-start gap-4">
        <p className={quoteTextVariants({ size: resolvedSize })}>{quote}</p>
        <cite className="label-sm-regular not-italic">{quoteAuthor}</cite>
      </blockquote>
      <Separator className="w-full" color="light" />
      <QuoteArticleSection
        articleAuthors={articleAuthors}
        articleTitle={articleTitle}
        bylineIntro={bylineIntro}
        image={image}
        link={link}
        size={resolvedSize}
      />
    </article>
  );
};

QuoteCard.displayName = "QuoteCard";
