import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { FastArticleHero } from "./FastArticleHero";
import { TheCornerLogo } from "@/components/icons/the-corner-logo";

const johnDoe = { _id: "john-doe", href: "/author/john-doe", name: "John Doe" };

const fastHeroTopics = [
  {
    id: "national-review",
    href: "/topics/national-review",
    label: "National Review",
  },
];

const fastHeroImage = {
  alt: "The Cost of Fraud magazine cover",
  sizes: "(min-width: 90rem) 50vw, 100vw",
  src: "https://placeholdit.com/720x432/dddddd/999999",
  width: 720,
  height: 432,
};

const fastHeroVideoThumbnail = {
  alt: "",
  sizes: "(min-width: 90rem) 50vw, 100vw",
  src: "https://placeholdit.com/720x437/dddddd/999999",
  width: 720,
  height: 437,
};

const meta = {
  title: "Article/Fast Article Hero",
  component: FastArticleHero,
} satisfies Meta<typeof FastArticleHero>;

export default meta;

export const Fast: StoryObj<typeof FastArticleHero> = {
  render: (args) => <FastArticleHero {...args} />,
  args: {
    authors: [johnDoe],
    dek: "World Cup tourists are discovering the little secret of American abundance. We plan to keep sharing and defending it for a long time to come.",
    media: {
      kind: "image",
      image: fastHeroImage,
      caption: "illustration by Alex Anderson",
    },
    publishedLabel: "February 25, 2026 10:10 am",
    sectionLogo: <TheCornerLogo size="sm" />,
    shareUrl: "https://www.nationalreview.com/news/the-cost-of-fraud",
    title: "The Cost of Fraud: The New Issue of NR Is Out",
    topics: fastHeroTopics,
  },
};

export const FastNoDek: StoryObj<typeof FastArticleHero> = {
  render: (args) => <FastArticleHero {...args} />,
  args: {
    ...Fast.args,
    dek: undefined,
  },
};

export const FastVideoHorizontal: StoryObj<typeof FastArticleHero> = {
  render: (args) => <FastArticleHero {...args} />,
  args: {
    ...Fast.args,
    media: {
      kind: "video",
      videoSrc:
        "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
      thumbnail: fastHeroVideoThumbnail,
      videoTitle: "The Cost of Fraud: The New Issue of NR Is Out",
      orientation: "horizontal",
    },
  },
};

export const FastNoImage: StoryObj<typeof FastArticleHero> = {
  render: (args) => <FastArticleHero {...args} />,
  args: {
    ...Fast.args,
    media: undefined,
    dek: "",
  },
};

export const FastWithArchiveBadge: StoryObj<typeof FastArticleHero> = {
  render: (args) => <FastArticleHero {...args} />,
  parameters: {
    docs: {
      description: {
        story:
          "Archive badge stacks above the date on mobile and sits inline with the date on desktop. Compare with Slow With Archive Badge, which keeps the badge inline at all breakpoints.",
      },
    },
  },
  args: {
    ...Fast.args,
    showArchiveBadge: true,
  },
};
