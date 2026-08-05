import { singleBlockPortableText } from "@/lib/test/portable-text";

import type {
  TopicArticleItem,
  TopicFeaturedArticle,
  TopicMediaCardData,
  TopicNewsletterData,
  TopicQuoteCardData,
} from "./TopicContentPackage.types";

/** CC0 sample video (Mozilla MDN interactive examples). */
export const mockVideoSrc =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

const storyPlaceholderImage = (width: number, height: number, alt: string) => ({
  alt,
  height,
  src: `https://placeholdit.com/${width}x${height}/dddddd/999999`,
  width,
});

export const mockThumbnail = storyPlaceholderImage(300, 533, "Video thumbnail");

export const mockCardImage = storyPlaceholderImage(80, 80, "Article thumbnail");

export const mockFeaturedImage = storyPlaceholderImage(
  900,
  900,
  "Featured article image",
);

export const mockAuthors = [
  {
    _id: "1",
    href: "/author/first-last-name",
    name: "First Last Name",
  },
];

export const mockCardTitle = "Card Title Lorem Ipsum Dolor Sit Amet" as const;

export const mockTheWeekCover = {
  alt: "The Week",
  src: "/newsletters/The_Week.svg",
} as const;

export const mockTheWeekDescription =
  "National Review’s popular digest of current events, brought to you by the NR Editors.";

export const mockNewsletter: TopicNewsletterData = {
  description: mockTheWeekDescription,
  frequencyLabel: "Weekly",
  image: mockTheWeekCover,
  title: "The Week",
};

export const mockQuote =
  '"A security win can look and feel like a loss — that is the nature of deterrence."';

export const mockMediaCard: TopicMediaCardData = {
  articleId: "video-article-1",
  durationLabel: "11:30",
  orientation: "vertical",
  thumbnail: mockThumbnail,
  videoSrc: mockVideoSrc,
  videoTitle: "With the War in Iran, the Press Is Not the Story",
};

export const mockQuoteCard: TopicQuoteCardData = {
  articleAuthors: [...mockAuthors],
  articleImage: mockCardImage,
  articleLink: { href: "/article/security-win" },
  articleTitle: mockCardTitle,
  quote: mockQuote,
  quoteAuthor: "Andrew C. McCarthy",
};

export const mockQuoteLedQuoteCard: TopicQuoteCardData = {
  articleAuthors: [...mockAuthors],
  articleImage: mockCardImage,
  articleLink: { href: "/article/conversation-with-justice-gorsuch" },
  articleTitle: "A Conversation with Justice Gorsuch",
  quote:
    '"James Buckley was a deep influence on me as a judge and one of the most gentle men I knew."',
  quoteAuthor: "Supreme Court Justice Neil Gorsuch",
};

export const mockFeatured: TopicFeaturedArticle = {
  authors: [...mockAuthors],
  dek: singleBlockPortableText(
    "The war against Iran brings a new danger and another complication",
  ),
  href: "/article/irans-stranglehold-strait-of-hormuz",
  image: mockFeaturedImage,
  mediaDuration: "1:23",
  mediaType: "audio",
  title: "Iran's Stranglehold on the Strait of Hormuz",
};

export const mockRelatedStories = [
  {
    authors: [...mockAuthors],
    href: "/article/related-one",
    image: mockCardImage,
    title: mockCardTitle,
  },
  {
    authors: [...mockAuthors],
    href: "/article/related-two",
    image: mockCardImage,
    title: mockCardTitle,
  },
];

export const createSideArticles = (
  count: number,
  prefix: string,
): TopicArticleItem[] =>
  Array.from({ length: count }, (_, index) => ({
    authors: [...mockAuthors],
    id: `${prefix}-${index}`,
    image: mockCardImage,
    link: { href: `/article/${prefix}-${index}` },
    title: mockCardTitle,
  }));
