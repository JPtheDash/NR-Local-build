import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { SlowArticleHero } from "./SlowArticleHero";

const johnDoe = { _id: "john-doe", href: "/author/john-doe", name: "John Doe" };

const slowHeroTopics = [
  {
    id: "national-review",
    href: "/topics/national-review",
    label: "National Review",
  },
];

const slowHeroImage = {
  alt: "The Cost of Fraud magazine cover",
  sizes: "(min-width: 90rem) 50vw, 100vw",
  src: "https://placeholdit.com/720x432/dddddd/999999",
  width: 720,
  height: 432,
};

const meta = {
  title: "Article/Slow Article Hero",
  component: SlowArticleHero,
} satisfies Meta<typeof SlowArticleHero>;

export default meta;

export const Slow: StoryObj<typeof SlowArticleHero> = {
  render: (args) => <SlowArticleHero {...args} />,
  args: {
    authors: [johnDoe],
    dek: "World Cup tourists are discovering the little secret of American abundance. We plan to keep sharing and defending it for a long time to come.",
    media: {
      kind: "image",
      image: slowHeroImage,
      caption: "illustration by Alex Anderson",
    },
    publishedLabel: "February 25, 2026 10:10 am",
    shareUrl: "https://www.nationalreview.com/news/the-real-america",
    topics: slowHeroTopics,
    title: "The Real America",
  },
};

export const SlowNoDek: StoryObj<typeof SlowArticleHero> = {
  render: (args) => <SlowArticleHero {...args} />,
  args: {
    ...Slow.args,
    dek: undefined,
  },
};

export const SlowVideoHorizontal: StoryObj<typeof SlowArticleHero> = {
  render: (args) => <SlowArticleHero {...args} />,
  args: {
    ...Slow.args,
    media: {
      kind: "video",
      url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      orientation: "horizontal",
      thumbnail: slowHeroImage,
    },
  },
};

export const SlowVideoVertical: StoryObj<typeof SlowArticleHero> = {
  render: (args) => <SlowArticleHero {...args} />,
  args: {
    ...Slow.args,
    media: {
      kind: "video",
      url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      orientation: "vertical",
      thumbnail: slowHeroImage,
    },
  },
};

export const SlowWithArchiveBadge: StoryObj<typeof SlowArticleHero> = {
  render: (args) => <SlowArticleHero {...args} />,
  parameters: {
    docs: {
      description: {
        story:
          "Archive badge stays on the same line as the date on mobile and desktop. Compare with Fast With Archive Badge, which stacks the badge above the date on mobile only.",
      },
    },
  },
  args: {
    ...Slow.args,
    title: "The Cost of Fraud: The New Issue of NR Is Out",
    showArchiveBadge: true,
  },
};
