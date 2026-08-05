import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";
import { stegaClean } from "next-sanity";
import type { ImageProps } from "@/components/Image/Image";

import { urlFor } from "@/sanity/image";
import { mapArticleCardBase } from "@/sanity/map-article-card";

import type {
  PrimaryArticle,
  SecondaryArticle,
  Topic,
  TopicList,
  TopicListContentPackageProps,
} from "./topic-list-content-package-types";

type SanityTopicListContentPackage = Extract<
  NonNullable<
    NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
  >[number],
  { _type: "topicListContentPackage" }
>;

type SanityTopic = NonNullable<SanityTopicListContentPackage["topics"]>[number];

type SanityArticle = SanityTopic["articles"][number];

type SanityHeroImage = NonNullable<SanityArticle["heroImage"]>;

type MappedImage = Pick<
  ImageProps,
  "alt" | "blurDataURL" | "height" | "placeholder" | "src" | "width"
>;

const PRIMARY_IMAGE_MAX_WIDTH = 320;
const PRIMARY_IMAGE_MAX_HEIGHT = 180;
const MAX_TOPICS = 10;
const MIN_ARTICLES_PER_TOPIC = 4;

const mapImage = (
  heroImage: SanityHeroImage | null | undefined,
): MappedImage | null => {
  const dimensions = heroImage?.image?.dimensions;
  const alt = stegaClean(heroImage?.alt ?? "").trim();
  if (
    !alt ||
    !heroImage?.image?.asset ||
    !dimensions?.width ||
    !dimensions.height
  ) {
    return null;
  }

  const { lqip } = heroImage.image;

  return {
    src: urlFor(heroImage.image)
      .width(PRIMARY_IMAGE_MAX_WIDTH)
      .height(PRIMARY_IMAGE_MAX_HEIGHT)
      .fit("max")
      .url(),
    alt,
    width: PRIMARY_IMAGE_MAX_WIDTH,
    height: PRIMARY_IMAGE_MAX_HEIGHT,
    ...(lqip ? { blurDataURL: lqip, placeholder: "blur" as const } : {}),
  };
};

const mapPrimaryArticle = (article: SanityArticle): PrimaryArticle | null => {
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }
  return {
    _role: "primary",
    title: base.title,
    link: { href: base.href },
    authors: base.authors,
    image: mapImage(article.heroImage) ?? undefined,
  };
};

const mapSecondaryArticle = (
  article: SanityArticle,
): SecondaryArticle | null => {
  const base = mapArticleCardBase(article);
  if (!base) {
    return null;
  }
  return {
    _role: "secondary",
    title: base.title,
    link: { href: base.href },
    authors: base.authors,
  };
};

export const buildTopicList = (
  rawTopics: SanityTopic[] | null | undefined,
): TopicList | null => {
  if (!rawTopics?.length) {
    return null;
  }

  const seenIds = new Set<string>();
  const topics: Topic[] = [];

  for (const rawTopic of rawTopics) {
    if (topics.length >= MAX_TOPICS) {
      break;
    }

    const topicTitle = stegaClean(rawTopic.title ?? "").trim();

    // GROQ already orders by publicationDate desc, _createdAt desc
    const freshArticles = rawTopic.articles.filter((a) => {
      const slug = stegaClean(a.slug ?? "").trim();
      const id = stegaClean(a._id);
      return Boolean(a.title) && Boolean(slug) && !seenIds.has(id);
    });

    if (topicTitle && freshArticles.length >= MIN_ARTICLES_PER_TOPIC) {
      const [primaryRaw, sec1Raw, sec2Raw, sec3Raw] = freshArticles;

      const primary = mapPrimaryArticle(primaryRaw);
      const sec1 = mapSecondaryArticle(sec1Raw);
      const sec2 = mapSecondaryArticle(sec2Raw);
      const sec3 = mapSecondaryArticle(sec3Raw);

      if (primary && sec1 && sec2 && sec3) {
        seenIds.add(stegaClean(primaryRaw._id));
        seenIds.add(stegaClean(sec1Raw._id));
        seenIds.add(stegaClean(sec2Raw._id));
        seenIds.add(stegaClean(sec3Raw._id));

        topics.push({
          title: topicTitle,
          primary,
          secondary: [sec1, sec2, sec3],
        });
      }
    }
  }
  if (topics.length < 2) {
    return null;
  }
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
  return topics as unknown as TopicList;
};

export const mapTopicListContentPackageToProps = (
  pkg: SanityTopicListContentPackage,
): TopicListContentPackageProps | null => {
  const topics = buildTopicList(pkg.topics);
  if (!topics) {
    return null;
  }
  return { topics };
};
