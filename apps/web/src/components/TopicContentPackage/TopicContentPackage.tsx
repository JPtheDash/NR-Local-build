"use client";

import type { ReactNode } from "react";
import { useId } from "react";
import { useT } from "next-i18next/client";

import { FeaturedHeroCard } from "@/components/FeaturedHeroCard/FeaturedHeroCard";
import type { FeaturedHeroRelatedStory } from "@/components/FeaturedHeroCard/FeaturedHeroCard.types";
import { MediaCard } from "@/components/MediaCard/MediaCard";
import { NewsletterCard } from "@/components/NewsletterCard/NewsletterCard";
import { NewsletterSubscribeCard } from "@/components/NewsletterSubscribeCard/NewsletterSubscribeCard";
import { QuoteCard } from "@/components/QuoteCard/QuoteCard";
import { Card } from "@/components/Card/Card";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import { Separator } from "@/components/ui/separator/separator";
import { Spacer } from "@/components/ui/spacer/spacer";
import type { SemanticHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";
import { resolveChildHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";
import { cn } from "@/lib/cn";

import type {
  TopicArticleItem,
  TopicContentPackageProps,
  TopicFeaturedArticle,
  TopicMediaCardData,
  TopicNewsletterData,
  TopicQuoteCardData,
} from "./TopicContentPackage.types";

export type {
  TopicArticleItem,
  TopicContentPackageProps,
  TopicFeaturedArticle,
  TopicMediaCardData,
  TopicNewsletterData,
  TopicQuoteCardData,
} from "./TopicContentPackage.types";

// Both related stories and side articles are fixed at 2 per the content model.
const MAX_BOTTOM_CARDS = 2;

const toRelatedStoryItems = (
  stories: readonly FeaturedHeroRelatedStory[],
): TopicArticleItem[] =>
  stories.slice(0, MAX_BOTTOM_CARDS).map((story) => ({
    authors: story.authors,
    id: story.href,
    image: story.image,
    link: { href: story.href },
    title: story.title,
  }));

type TopicGridColumnProps = Readonly<{
  children: ReactNode;
  className?: string;
  span: "3" | "6";
}>;

const TopicGridColumn = ({
  children,
  className,
  span,
}: TopicGridColumnProps) => (
  <div
    className={cn(
      "w-full min-w-0",
      span === "3" ? "col-span-3" : "col-span-6",
      className,
    )}
  >
    {children}
  </div>
);

type TopicCardListProps = Readonly<{
  items: readonly TopicArticleItem[];
  separated?: boolean;
}>;

const TopicCardList = ({ items, separated = true }: TopicCardListProps) => {
  if (items.length === 0) {
    return null;
  }

  return (
    <ul className="m-0 flex list-none flex-col gap-6 p-0" role="list">
      {items.map((item, index) => (
        <li
          className={cn(separated && index > 0 && "flex flex-col gap-6")}
          key={item.id}
        >
          {separated && index > 0 ? <Separator /> : null}
          <Card
            authors={item.authors}
            className="gap-3"
            image={item.image}
            link={item.link}
            size="xs"
            title={item.title}
          />
        </li>
      ))}
    </ul>
  );
};

type TopicPackageMediaCardProps = Readonly<{
  headingTag: SemanticHeadingTag;
  mediaCard: TopicMediaCardData;
  size: "lg" | "md";
}>;

const TopicPackageMediaCard = ({
  headingTag,
  mediaCard,
  size,
}: TopicPackageMediaCardProps) => (
  <MediaCard
    articleId={mediaCard.articleId}
    className="w-full"
    durationLabel={mediaCard.durationLabel}
    frameClassName="aspect-9/16"
    headingTag={headingTag}
    hideControls
    idleOverlay="duration-badge"
    orientation={mediaCard.orientation}
    size={size}
    thumbnail={mediaCard.thumbnail}
    videoSrc={mediaCard.videoSrc}
    videoTitle={mediaCard.videoTitle}
  />
);

type TopicQuoteCardProps = Readonly<{
  bylineIntro: string;
  data: TopicQuoteCardData;
  showArticleImage?: boolean;
  size: "md" | "sm";
}>;

const TopicQuoteCard = ({
  bylineIntro,
  data,
  showArticleImage = false,
  size,
}: TopicQuoteCardProps) => (
  <QuoteCard
    articleAuthors={data.articleAuthors}
    articleTitle={data.articleTitle}
    bylineIntro={bylineIntro}
    image={showArticleImage ? data.articleImage : undefined}
    link={data.articleLink}
    quote={data.quote}
    quoteAuthor={data.quoteAuthor}
    size={size}
  />
);

type TopicPackageNewsletterProps = Readonly<{
  newsletter: TopicNewsletterData;
}>;

const TopicPackageNewsletter = ({
  newsletter,
}: TopicPackageNewsletterProps) => (
  <>
    <NewsletterCard
      className="w-full lg:hidden"
      frequencyLabel={newsletter.frequencyLabel}
      image={newsletter.image}
      showSelectControl={false}
      size="sm"
      title={newsletter.title}
      variant="default"
    />
    {newsletter.newsletterId == null ? (
      <NewsletterCard
        className="hidden w-full min-w-0 lg:block"
        description={newsletter.description}
        frequencyLabel={newsletter.frequencyLabel}
        image={newsletter.image}
        selected
        showSelectControl={false}
        size="lg"
        title={newsletter.title}
        variant="email"
      />
    ) : (
      <NewsletterSubscribeCard
        className="hidden w-full min-w-0 lg:block"
        description={newsletter.description}
        frequencyLabel={newsletter.frequencyLabel}
        image={newsletter.image}
        newsletterId={newsletter.newsletterId}
        selected
        showSelectControl={false}
        size="lg"
        title={newsletter.title}
        variant="email"
      />
    )}
  </>
);

type TopicFeaturedHeroProps = Readonly<{
  featured: TopicFeaturedArticle;
  relatedStories?: readonly FeaturedHeroRelatedStory[];
  size?: "lg" | "sm";
}>;

const resolveFeaturedBylineLabel = (
  mediaType: TopicFeaturedArticle["mediaType"],
) =>
  mediaType === "audio" || mediaType === "video"
    ? "writtenAndNarratedBy"
    : "by";

const TopicFeaturedHero = ({
  featured,
  relatedStories,
  size = "lg",
}: TopicFeaturedHeroProps) => {
  const capped =
    relatedStories && relatedStories.length > 0
      ? relatedStories.slice(0, MAX_BOTTOM_CARDS)
      : undefined;
  // Figma shows the media badge only on the mobile (sm) featured hero.
  const showMediaBadge = size === "sm";
  const mediaType = showMediaBadge ? featured.mediaType : undefined;
  const mediaDuration = showMediaBadge ? featured.mediaDuration : undefined;

  return (
    <FeaturedHeroCard
      authors={featured.authors}
      bylineLabel={resolveFeaturedBylineLabel(mediaType)}
      dek={featured.dek}
      href={featured.href}
      image={featured.image}
      mediaDuration={mediaDuration}
      mediaType={mediaType}
      relatedStories={capped}
      showImageBorder={false}
      size={size}
      title={featured.title}
    />
  );
};

const TopicMobileRegion = ({ children }: { children: ReactNode }) => (
  <div
    className="col-span-12 flex flex-col gap-8 lg:hidden"
    data-testid="topic-package-mobile"
  >
    {children}
  </div>
);

const TopicDesktopRegion = ({ children }: { children: ReactNode }) => (
  <div className="hidden lg:contents" data-testid="topic-package-desktop">
    {children}
  </div>
);

const TopicSectionSpacer = ({ topSpacing }: { topSpacing: boolean }) => {
  if (!topSpacing) {
    return null;
  }

  return (
    <>
      <Spacer
        className="col-span-12 lg:hidden"
        data-testid="topic-package-top-spacer-mobile"
        size="lg"
      />
      <Spacer
        className="col-span-12 hidden lg:block"
        data-testid="topic-package-top-spacer-desktop"
        size="xl"
      />
    </>
  );
};

const TopicBottomSpacer = () => (
  <>
    <Spacer className="col-span-12 lg:hidden" size="lg" />
    <Spacer className="col-span-12 hidden lg:block" size="xl" />
  </>
);

type TopicStackProps = Readonly<{
  bylineIntro: string;
  mediaCard: TopicMediaCardData;
  mediaCardHeadingTag: SemanticHeadingTag;
  newsletter: TopicNewsletterData;
  quoteCard: TopicQuoteCardData;
}>;

type TopicDefaultMobileStackProps = TopicStackProps &
  Readonly<{
    featured: TopicFeaturedArticle;
    relatedStories?: readonly FeaturedHeroRelatedStory[];
  }>;

const TopicDefaultMobileStack = ({
  bylineIntro,
  featured,
  mediaCard,
  mediaCardHeadingTag,
  newsletter,
  quoteCard,
  relatedStories,
}: TopicDefaultMobileStackProps) => (
  <TopicMobileRegion>
    <TopicFeaturedHero featured={featured} size="sm" />
    <TopicCardList
      items={relatedStories ? toRelatedStoryItems(relatedStories) : []}
    />
    <TopicPackageMediaCard
      headingTag={mediaCardHeadingTag}
      mediaCard={mediaCard}
      size="md"
    />
    <TopicQuoteCard bylineIntro={bylineIntro} data={quoteCard} size="sm" />
    <TopicPackageNewsletter newsletter={newsletter} />
  </TopicMobileRegion>
);

const TopicDefaultDesktopStack = ({
  bylineIntro,
  featured,
  mediaCard,
  mediaCardHeadingTag,
  newsletter,
  quoteCard,
  relatedStories,
}: TopicDefaultMobileStackProps) => (
  <TopicDesktopRegion>
    <TopicGridColumn span="3">
      <div className="flex flex-col gap-8">
        <TopicPackageMediaCard
          headingTag={mediaCardHeadingTag}
          mediaCard={mediaCard}
          size="md"
        />
        <TopicQuoteCard bylineIntro={bylineIntro} data={quoteCard} size="md" />
      </div>
    </TopicGridColumn>
    <TopicGridColumn span="6">
      <TopicFeaturedHero featured={featured} relatedStories={relatedStories} />
    </TopicGridColumn>
    <TopicGridColumn span="3">
      <TopicPackageNewsletter newsletter={newsletter} />
    </TopicGridColumn>
  </TopicDesktopRegion>
);

type TopicQuoteLedStackProps = TopicStackProps &
  Readonly<{
    sideArticles: readonly TopicArticleItem[];
  }>;

const TopicQuoteLedMobileStack = ({
  bylineIntro,
  mediaCard,
  mediaCardHeadingTag,
  newsletter,
  quoteCard,
  sideArticles,
}: TopicQuoteLedStackProps) => (
  <TopicMobileRegion>
    <TopicPackageMediaCard
      headingTag={mediaCardHeadingTag}
      mediaCard={mediaCard}
      size="md"
    />
    <TopicQuoteCard
      bylineIntro={bylineIntro}
      data={quoteCard}
      showArticleImage
      size="sm"
    />
    <TopicCardList
      items={sideArticles.slice(0, MAX_BOTTOM_CARDS)}
      separated={false}
    />
    <TopicPackageNewsletter newsletter={newsletter} />
  </TopicMobileRegion>
);

const TopicQuoteLedDesktopStack = ({
  bylineIntro,
  mediaCard,
  mediaCardHeadingTag,
  newsletter,
  quoteCard,
  sideArticles,
}: TopicQuoteLedStackProps) => (
  <TopicDesktopRegion>
    <TopicGridColumn span="3">
      <div className="flex flex-col gap-8">
        <TopicQuoteCard bylineIntro={bylineIntro} data={quoteCard} size="md" />
        <TopicCardList
          items={sideArticles.slice(0, MAX_BOTTOM_CARDS)}
          separated={false}
        />
      </div>
    </TopicGridColumn>
    <TopicGridColumn span="6">
      <TopicPackageMediaCard
        headingTag={mediaCardHeadingTag}
        mediaCard={mediaCard}
        size="lg"
      />
    </TopicGridColumn>
    <TopicGridColumn span="3">
      <TopicPackageNewsletter newsletter={newsletter} />
    </TopicGridColumn>
  </TopicDesktopRegion>
);

export const TopicContentPackage = (props: TopicContentPackageProps) => {
  const headingId = useId();
  const { t } = useT("byline");
  const {
    className,
    headingAs = "h2",
    id,
    label,
    newsletter,
    quoteCard,
    secondaryText,
    topSpacing = true,
    "data-testid": dataTestId,
  } = props;

  const mediaCardHeadingTag = resolveChildHeadingTag(headingAs);
  const isQuoteLed = props.variant === "quote-led";
  const stackProps = {
    bylineIntro: t("by"),
    mediaCard: props.mediaCard,
    mediaCardHeadingTag,
    newsletter,
    quoteCard,
  };

  return (
    <section
      aria-labelledby={headingId}
      className={cn("grid-standard bg-bg-base-primary", className)}
      data-testid={dataTestId}
      id={id}
    >
      <TopicSectionSpacer topSpacing={topSpacing} />
      <SectionHeader
        className="col-span-12 mb-8 lg:hidden"
        data-testid="topic-package-section-header-mobile"
        headingAs={headingAs}
        headingId={headingId}
        label={label}
        secondaryText={secondaryText}
        size="sm"
      />
      <SectionHeader
        className="col-span-12 mb-10 hidden lg:flex"
        data-testid="topic-package-section-header-desktop"
        headingAs={headingAs}
        label={label}
        secondaryText={secondaryText}
        size="md"
      />
      {isQuoteLed ? (
        <>
          <TopicQuoteLedMobileStack
            {...stackProps}
            sideArticles={props.sideArticles}
          />
          <TopicQuoteLedDesktopStack
            {...stackProps}
            sideArticles={props.sideArticles}
          />
        </>
      ) : (
        <>
          <TopicDefaultMobileStack
            {...stackProps}
            featured={props.featured}
            relatedStories={props.relatedStories}
          />
          <TopicDefaultDesktopStack
            {...stackProps}
            featured={props.featured}
            relatedStories={props.relatedStories}
          />
        </>
      )}
      <TopicBottomSpacer />
    </section>
  );
};

TopicContentPackage.displayName = "TopicContentPackage";
