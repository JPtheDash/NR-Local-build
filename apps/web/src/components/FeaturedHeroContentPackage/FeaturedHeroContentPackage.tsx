import { Fragment, useId } from "react";
import type { ComponentProps } from "react";

import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { FeaturedHeroCard } from "@/components/FeaturedHeroCard/FeaturedHeroCard";
import type { DekValue } from "@/components/FeaturedHeroCard/FeaturedHeroCard.types";
import { featuredHeroContentPackageCardStackVariants } from "@/components/FeaturedHeroContentPackage/featured-hero-content-package-variants";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import { SubscriptionCtaBlock } from "@/components/SubscriptionCtaBlock/SubscriptionCtaBlock";
import type { SubscriptionCtaBlockProps } from "@/components/SubscriptionCtaBlock/SubscriptionCtaBlock";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";
import Link from "next/link";

type CardComponentProps = ComponentProps<typeof Card>;
type FeaturedHeroCardProps = ComponentProps<typeof FeaturedHeroCard>;

type PackageCardSize = Extract<
  NonNullable<CardComponentProps["size"]>,
  "md" | "xs"
>;

export type FeaturedHeroContentPackageCard = Readonly<
  Required<Pick<CardComponentProps, "link" | "title">> &
    Pick<CardComponentProps, "authors" | "image">
>;

export type FeaturedHeroContentPackageHero = Readonly<
  Pick<
    FeaturedHeroCardProps,
    | "authors"
    | "bylineLabel"
    | "dek"
    | "href"
    | "image"
    | "mediaDuration"
    | "mediaType"
    | "relatedStories"
    | "title"
  > & {
    mobileDek?: DekValue;
  }
>;

export type FeaturedHeroContentPackageFeed = Readonly<
  { label: string } & Pick<ComponentProps<typeof Link>, "href">
>;

export type FeaturedHeroContentPackageSubscriptionCta = Readonly<
  Pick<SubscriptionCtaBlockProps, "cta" | "image" | "text">
>;

export type FeaturedHeroContentPackageProps = Readonly<
  Omit<ComponentProps<"section">, "children"> & {
    hero: FeaturedHeroContentPackageHero;
    standardCards: readonly FeaturedHeroContentPackageCard[];
    recommendedCards: readonly FeaturedHeroContentPackageCard[];
    recommendedLabel?: string;
    feed?: FeaturedHeroContentPackageFeed;
    subscriptionCta?: FeaturedHeroContentPackageSubscriptionCta;
  }
>;

function packageCardKey(
  card: FeaturedHeroContentPackageCard,
  index: number,
): string {
  return `${card.title}-${index}`;
}

type PackageCardProps = Readonly<{
  card: FeaturedHeroContentPackageCard;
  link?: NonNullable<CardComponentProps["link"]>;
  reverse?: boolean;
  size: PackageCardSize;
  wrapperClassName?: string;
}>;

function PackageCard({
  card,
  link = card.link,
  reverse,
  size,
  wrapperClassName,
}: PackageCardProps) {
  const cardElement = (
    <Card
      authors={card.authors}
      image={card.image}
      link={link ?? undefined}
      reverse={reverse}
      size={size}
      title={card.title}
    />
  );

  if (wrapperClassName) {
    return <div className={wrapperClassName}>{cardElement}</div>;
  }

  return cardElement;
}

type PackageCardStackProps = Readonly<{
  cards: readonly FeaturedHeroContentPackageCard[];
  size: PackageCardSize;
  reverse?: boolean;
  reverseFromLg?: boolean;
  stack: "standard" | "recommended";
  showSeparators?: boolean;
}>;

function PackageCardStack({
  cards,
  size,
  reverse = true,
  reverseFromLg = false,
  stack,
  showSeparators = false,
}: PackageCardStackProps) {
  return (
    <div className={featuredHeroContentPackageCardStackVariants({ stack })}>
      {cards.map((card, index) => (
        <Fragment key={packageCardKey(card, index)}>
          {showSeparators && index > 0 ? (
            <Separator orientation="horizontal" />
          ) : null}
          {reverseFromLg ? (
            <>
              <PackageCard
                card={card}
                size={size}
                wrapperClassName="lg:hidden"
                link={card.link}
              />
              <PackageCard
                card={card}
                reverse
                size={size}
                wrapperClassName="hidden lg:block"
                link={card.link}
              />
            </>
          ) : (
            <PackageCard card={card} reverse={reverse} size={size} />
          )}
        </Fragment>
      ))}
    </div>
  );
}

type StandardCardStackProps = Readonly<{
  cards: readonly FeaturedHeroContentPackageCard[];
}>;

type PackageHeroProps = Readonly<{
  hero: FeaturedHeroContentPackageHero;
}>;

function PackageHero({ hero }: PackageHeroProps) {
  const { mobileDek, dek, ...heroRest } = hero;
  return (
    <>
      <FeaturedHeroCard
        {...heroRest}
        className="hidden w-full max-w-none items-stretch lg:flex"
        dek={dek}
        imagePosition="below"
        size="lg"
      />
      <FeaturedHeroCard
        {...heroRest}
        className="w-full max-w-none lg:hidden"
        dek={mobileDek ?? dek}
        imagePosition="below"
        size="sm"
      />
    </>
  );
}

function StandardCardStack({ cards }: StandardCardStackProps) {
  const [first, second] = cards;

  if (!first && !second) {
    return null;
  }

  return (
    <div
      className={featuredHeroContentPackageCardStackVariants({
        stack: "standard",
      })}
    >
      {first && (
        <Card
          authors={first.authors}
          image={first.image}
          imageAspectRatio="5/7"
          link={first.link}
          reverse
          size="md"
          title={first.title}
        />
      )}
      {second && (
        <>
          <div className="hidden lg:block">
            <Card
              authors={second.authors}
              image={second.image}
              link={second.link}
              reverse
              size="md"
              title={second.title}
            />
          </div>
          <div className="lg:hidden">
            <Card
              authors={second.authors}
              image={second.image}
              link={second.link}
              size="sm"
              title={second.title}
            />
          </div>
        </>
      )}
    </div>
  );
}

type RecommendedColumnProps = Readonly<{
  label: string;
  cards: readonly FeaturedHeroContentPackageCard[];
  feed?: FeaturedHeroContentPackageFeed;
  subscriptionCta?: FeaturedHeroContentPackageSubscriptionCta;
}>;

function RecommendedColumn({
  label,
  cards,
  feed,
  subscriptionCta,
}: RecommendedColumnProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="flex w-full min-w-0 flex-col gap-6"
    >
      <SectionHeader
        headingAs="h2"
        headingId={headingId}
        label={label}
        size="md"
      />
      <Separator orientation="horizontal" />
      <PackageCardStack
        cards={cards}
        reverseFromLg
        showSeparators
        size="xs"
        stack="recommended"
      />
      {feed ? (
        <Button asChild fullWidth size="lg" variant="secondary">
          <Link href={feed.href}>{feed.label}</Link>
        </Button>
      ) : null}
      {subscriptionCta ? <SubscriptionCtaBlock {...subscriptionCta} /> : null}
    </section>
  );
}

export const FeaturedHeroContentPackage = ({
  hero,
  standardCards,
  recommendedCards,
  recommendedLabel = "Recommended for you",
  feed,
  subscriptionCta,
  className,
  ...rest
}: FeaturedHeroContentPackageProps) => {
  return (
    <section
      aria-label="Featured hero content package"
      className={cn("w-full min-w-0 pt-8 pb-16 lg:py-16", className)}
      data-testid="featured-hero-content-package"
      {...rest}
    >
      <div className="grid-standard gap-y-8 lg:items-stretch lg:gap-y-0">
        <div className="relative col-span-4 min-w-0 md:col-span-12 lg:col-span-6">
          <PackageHero hero={hero} />
          <Separator
            className="absolute inset-y-0 right-[calc(var(--grid-gutter)/-2)] hidden translate-x-1/2 lg:block"
            orientation="vertical"
          />
        </div>
        <div className="relative col-span-4 min-w-0 md:col-span-12 lg:col-span-3">
          <StandardCardStack cards={standardCards} />
          <Separator
            className="absolute inset-y-0 right-[calc(var(--grid-gutter)/-2)] hidden translate-x-1/2 lg:block"
            orientation="vertical"
          />
        </div>
        <Separator
          className="col-span-4 md:col-span-12 lg:hidden"
          orientation="horizontal"
        />
        <div className="col-span-4 min-w-0 md:col-span-12 lg:col-span-3">
          <RecommendedColumn
            cards={recommendedCards}
            feed={feed}
            label={recommendedLabel}
            subscriptionCta={subscriptionCta}
          />
        </div>
      </div>
    </section>
  );
};

FeaturedHeroContentPackage.displayName = "FeaturedHeroContentPackage";
