import type {
  DekValue,
  FeaturedHeroMediaType,
  FeaturedHeroRelatedStory,
} from "@/components/FeaturedHeroCard/FeaturedHeroCard.types";
import type { NewsletterCardImage } from "@/components/NewsletterCard/NewsletterCardMedia";
import type { SectionHeaderHeadingTag } from "@/components/SectionHeader/SectionHeader";
import type { ImageProps } from "@/components/Image/Image";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import type { VideoOrientation } from "@nr/shared/video-orientation";
import type { LinkProps } from "next/link";

export type TopicArticleItem = Readonly<{
  authors: BylineAuthor[];
  id: string;
  image?: ImageProps;
  link: LinkProps;
  title: string;
}>;

export type TopicQuoteCardData = Readonly<{
  articleAuthors: BylineAuthor[];
  articleImage?: ImageProps;
  articleLink: LinkProps;
  articleTitle: string;
  quote: string;
  quoteAuthor: string;
}>;

export type TopicFeaturedArticle = Readonly<{
  authors: BylineAuthor[];
  dek?: DekValue;
  href: string;
  image: ImageProps;
  mediaDuration?: string;
  mediaType?: FeaturedHeroMediaType;
  title: string;
}>;

export type TopicMediaCardData = Readonly<{
  articleId: string;
  durationLabel?: string;
  orientation: VideoOrientation;
  thumbnail: Pick<
    ImageProps,
    "alt" | "blurDataURL" | "height" | "placeholder" | "sizes" | "src" | "width"
  >;
  videoSrc: string;
  videoTitle?: string;
}>;

export type TopicNewsletterData = Readonly<{
  description?: string;
  frequencyLabel: string;
  image: NewsletterCardImage;
  // The id recorded on subscriptions and pushed to Customer.io (the Sanity
  // slug, not the Sanity _id); enables the subscribe form when present.
  newsletterId?: string;
  title: string;
}>;

type TopicContentPackageBaseProps = Readonly<{
  className?: string;
  "data-testid"?: string;
  headingAs?: SectionHeaderHeadingTag;
  id?: string;
  label: string;
  newsletter: TopicNewsletterData;
  quoteCard: TopicQuoteCardData;
  secondaryText?: string;
  topSpacing?: boolean;
}>;

type TopicDefaultVariantProps = Readonly<
  TopicContentPackageBaseProps & {
    featured: TopicFeaturedArticle;
    mediaCard: TopicMediaCardData;
    relatedStories?: readonly FeaturedHeroRelatedStory[];
    variant?: "default";
  }
>;

type TopicQuoteLedVariantProps = Readonly<
  TopicContentPackageBaseProps & {
    mediaCard: TopicMediaCardData;
    sideArticles: readonly TopicArticleItem[];
    variant: "quote-led";
  }
>;

export type TopicContentPackageProps =
  TopicDefaultVariantProps | TopicQuoteLedVariantProps;
