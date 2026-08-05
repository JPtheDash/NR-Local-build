import { describe, expect, it } from "vitest";

import type { ImageProps } from "@/components/Image/Image";
import type { sanityImageToProps } from "@/sanity/image";
import { mapTopicContentPackage } from "@/sanity/map-topic-content-package";
import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

type TopicPackageData = Extract<ContentPackage, { _type: "topicPackage" }>;

const stubImage: ImageProps = {
  alt: "Image",
  height: 533,
  sizes: "300px",
  src: "https://cdn.sanity.io/images/test/production/image.jpg",
  width: 300,
};

const buildImage: typeof sanityImageToProps = (heroImage) =>
  heroImage ? stubImage : undefined;

const heroImage = {
  alt: "Image",
  image: { asset: { _ref: "image-abc-1200x630-jpg", _type: "reference" } },
};

const quoteArticle = {
  _id: "quote-article",
  title: "Quoted Article",
  slug: "quoted-article",
  articleType: "article",
  section: { slug: "politics" },
  podcastSeries: null,
  byline: { authors: [] },
};

const videoArticle = (url: string, orientation = "vertical") => ({
  _id: "video-article-1",
  title: "A Vertical Video",
  slug: "a-vertical-video",
  heroImage,
  duration: "11:30",
  byline: { authors: [] },
  featuredVideo: { url, fileUrl: null, orientation },
});

const quoteLedPackage = (
  overrides: Partial<Record<string, unknown>> = {},
): TopicPackageData =>
  ({
    _key: "topic-1",
    _type: "topicPackage",
    internalLabel: null,
    variant: "quote-led",
    sectionHeader: "Watch Now",
    featuredArticle: null,
    relatedStories: null,
    promotedArticles: [],
    videoArticle: videoArticle(
      "https://play.aniview.com/pub-1/content-1/video.mp4",
    ),
    quoteCard: {
      quote: "A quote worth reading.",
      quoteAuthor: "Jane Doe",
      article: quoteArticle,
    },
    newsletter: {
      title: "The Week",
      frequencyLabel: "Weekly",
      slug: "the-week",
      description: "Digest",
      image: heroImage,
    },
    ...overrides,
  }) as unknown as TopicPackageData;

describe("mapTopicContentPackage", () => {
  it("maps the video article to a playable media card", () => {
    const result = mapTopicContentPackage(quoteLedPackage(), buildImage);
    expect(result?.mediaCard).toMatchObject({
      articleId: "video-article-1",
      videoSrc: "https://play.aniview.com/pub-1/content-1/video.mp4",
      orientation: "vertical",
      videoTitle: "A Vertical Video",
      durationLabel: "11:30",
    });
  });

  it("maps a non-Aniview (YouTube) video article the same way", () => {
    const result = mapTopicContentPackage(
      quoteLedPackage({
        videoArticle: videoArticle(
          "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        ),
      }),
      buildImage,
    );
    expect(result?.mediaCard.videoSrc).toBe(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    );
  });

  it("returns null when the video article is missing", () => {
    const result = mapTopicContentPackage(
      quoteLedPackage({ videoArticle: null }),
      buildImage,
    );
    expect(result).toBeNull();
  });
});
