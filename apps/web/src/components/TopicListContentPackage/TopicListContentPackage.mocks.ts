import type { BylineAuthor } from "@/components/ui/byline/byline";
import type {
  PrimaryArticle,
  SecondaryArticle,
  Topic,
  TopicList,
} from "@/components/TopicListContentPackage/topic-list-content-package-types";

export const mockAuthors = [
  {
    _id: "author-1",
    href: "/author/first-last-name",
    name: "First Last Name",
  },
] as const satisfies readonly BylineAuthor[];

export const mockCardTitle = "Card Title Lorem Ipsum Dolor Sit Amet";

export const mockFeaturedImage = {
  alt: "Article thumbnail",
  height: 90,
  src: "/featured-hero.png",
  width: 160,
};

const createSecondaryArticle = (
  slug: string,
  index: number,
): SecondaryArticle => ({
  _role: "secondary",
  authors: [...mockAuthors],
  link: { href: `/articles/${slug}-article-${index}` },
  title: mockCardTitle,
});

const createPrimaryArticle = (slug: string): PrimaryArticle => ({
  _role: "primary",
  authors: [...mockAuthors],
  image: mockFeaturedImage,
  link: { href: `/articles/${slug}-featured` },
  title: mockCardTitle,
});

export const createTopicListTopic = (slug: string, title: string): Topic => ({
  primary: createPrimaryArticle(slug),
  secondary: [
    createSecondaryArticle(slug, 1),
    createSecondaryArticle(slug, 2),
    createSecondaryArticle(slug, 3),
  ],
  title,
});

const topicLabels = [
  "Politics",
  "World",
  "Economy",
  "Culture",
  "Sports",
] as const;

export const createTopicListTopics = (
  prefix: string,
  count = 10,
): TopicList => {
  const topics = Array.from({ length: count }, (_, index) => {
    const label = topicLabels[index % topicLabels.length];
    const slug = `${prefix}-${label.toLowerCase()}-${index}`;

    return createTopicListTopic(slug, label);
  });

  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
  return topics as unknown as TopicList;
};

export const mockTopicListPackage = {
  topics: createTopicListTopics("topic", 10),
};
