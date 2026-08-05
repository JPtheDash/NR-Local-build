import { stegaClean } from "next-sanity";

import type {
  TopicArticleItem,
  TopicContentPackageProps,
  TopicFeaturedArticle,
  TopicMediaCardData,
  TopicNewsletterData,
  TopicQuoteCardData,
} from "@/components/TopicContentPackage/TopicContentPackage.types";
import type { ImageProps } from "@/components/Image/Image";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import type { sanityImageToProps } from "@/sanity/image";
import { mapArticleCardBase } from "@/sanity/map-article-card";
import { mapVideoArticleCard } from "@/sanity/map-video-article-card";
import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

type TopicPackageData = Extract<ContentPackage, { _type: "topicPackage" }>;

type ArticleCardItem = NonNullable<TopicPackageData["featuredArticle"]>;

type QuoteCardArticle = NonNullable<
  NonNullable<TopicPackageData["quoteCard"]>["article"]
>;

const featuredImageBox = { width: 900, height: 900 } as const;
const relatedStoryImageBox = { width: 80, height: 80 } as const;
const newsletterImageBox = { width: 200, height: 200 } as const;

export type BuildImage = typeof sanityImageToProps;

function mapFeaturedArticle(
  article: ArticleCardItem,
  buildImage: BuildImage,
  imageBox: Readonly<{ width: number; height: number }>,
): TopicFeaturedArticle | null {
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }

  const image = buildImage(article.heroImage, imageBox);
  if (!image) {
    return null;
  }

  return {
    title: base.title,
    href: base.href,
    image,
    authors: [...base.authors],
  };
}

function mapRelatedStory(
  article: ArticleCardItem,
  buildImage: BuildImage,
): {
  title: string;
  href: string;
  authors: BylineAuthor[];
  image?: ImageProps;
} | null {
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }

  const image = buildImage(article.heroImage, relatedStoryImageBox);

  return {
    title: base.title,
    href: base.href,
    authors: base.authors,
    ...(image ? { image } : {}),
  };
}

function mapTopicArticleItem(
  article: NonNullable<TopicPackageData["promotedArticles"]>[number],
): TopicArticleItem | null {
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }

  return {
    id: base.id,
    title: base.title,
    link: { href: base.href },
    authors: [...base.authors],
  };
}

function mapMediaCard(
  article: TopicPackageData["videoArticle"],
  buildImage: BuildImage,
): TopicMediaCardData | null {
  const video = mapVideoArticleCard(article, buildImage);
  if (!video) {
    return null;
  }

  return {
    articleId: video.articleId,
    videoSrc: video.videoSrc,
    orientation: video.orientation,
    thumbnail: video.thumbnail,
    ...(video.durationLabel ? { durationLabel: video.durationLabel } : {}),
    ...(video.videoTitle ? { videoTitle: video.videoTitle } : {}),
  };
}

function mapQuoteArticleFields(
  article: QuoteCardArticle,
  buildImage: BuildImage,
): Omit<TopicQuoteCardData, "quote" | "quoteAuthor"> | null {
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }

  const articleImage = buildImage(article.heroImage, relatedStoryImageBox);

  return {
    articleTitle: base.title,
    articleAuthors: [...base.authors],
    articleLink: { href: base.href },
    ...(articleImage ? { articleImage } : {}),
  };
}

function mapQuoteCard(
  data: TopicPackageData["quoteCard"],
  buildImage: BuildImage,
): TopicQuoteCardData | null {
  if (!data) {
    return null;
  }

  const quote = stegaClean(data.quote ?? "").trim();
  const quoteAuthor = stegaClean(data.quoteAuthor ?? "").trim();
  if (!quote || !quoteAuthor) {
    return null;
  }

  const { article } = data;
  if (!article) {
    return null;
  }

  const articleFields = mapQuoteArticleFields(article, buildImage);
  if (!articleFields) {
    return null;
  }

  return { quote, quoteAuthor, ...articleFields };
}

export function mapNewsletter(
  data: TopicPackageData["newsletter"],
  buildImage: BuildImage,
): TopicNewsletterData | null {
  if (!data) {
    return null;
  }

  const title = stegaClean(data.title ?? "").trim();
  const frequencyLabel = stegaClean(data.frequencyLabel ?? "").trim();
  if (!title || !frequencyLabel) {
    return null;
  }

  const imageProps = buildImage(data.image, newsletterImageBox);
  if (!imageProps) {
    return null;
  }

  const imageBlurProps =
    imageProps.placeholder === "blur" && imageProps.blurDataURL
      ? {
          blurDataURL: imageProps.blurDataURL,
          placeholder: imageProps.placeholder,
        }
      : {};

  const newsletterId = stegaClean(data.slug ?? "").trim();

  return {
    title,
    frequencyLabel,
    ...(newsletterId ? { newsletterId } : {}),
    ...(data.description
      ? { description: stegaClean(data.description).trim() }
      : {}),
    image: {
      src: imageProps.src,
      ...imageBlurProps,
    },
  };
}

export function mapTopicContentPackage(
  contentPackage: TopicPackageData,
  buildImage: BuildImage,
): TopicContentPackageProps | null {
  const label = stegaClean(contentPackage.sectionHeader ?? "").trim();
  if (!label) {
    return null;
  }

  const mediaCard = mapMediaCard(contentPackage.videoArticle, buildImage);
  if (!mediaCard) {
    return null;
  }

  const quoteCard = mapQuoteCard(contentPackage.quoteCard, buildImage);
  if (!quoteCard) {
    return null;
  }

  const newsletter = mapNewsletter(contentPackage.newsletter, buildImage);
  if (!newsletter) {
    return null;
  }

  const variant =
    stegaClean(contentPackage.variant ?? "default").trim() === "quote-led"
      ? "quote-led"
      : "default";

  if (variant === "quote-led") {
    const sideArticles = (contentPackage.promotedArticles ?? []).flatMap(
      (a) => {
        const mapped = mapTopicArticleItem(a);
        return mapped ? [mapped] : [];
      },
    );
    return {
      variant: "quote-led",
      label,
      mediaCard,
      quoteCard,
      newsletter,
      sideArticles,
    };
  }

  const featured = contentPackage.featuredArticle
    ? mapFeaturedArticle(
        contentPackage.featuredArticle,
        buildImage,
        featuredImageBox,
      )
    : null;
  if (!featured) {
    return null;
  }

  const relatedStories = (contentPackage.relatedStories ?? []).flatMap((a) => {
    const mapped = mapRelatedStory(a, buildImage);
    if (!mapped) {
      return [];
    }
    return [
      {
        title: mapped.title,
        href: mapped.href,
        authors: [...mapped.authors],
        ...(mapped.image ? { image: mapped.image } : {}),
      },
    ];
  });

  return {
    variant: "default",
    label,
    featured,
    mediaCard,
    quoteCard,
    newsletter,
    ...(relatedStories.length > 0 ? { relatedStories } : {}),
  };
}
