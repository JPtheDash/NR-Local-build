import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ArticleHeroImmersive } from "./ArticleHeroImmersive";

const johnDoe = { _id: "john-doe", href: "/author/john-doe", name: "John Doe" };

const backgroundImage = {
  alt: "",
  sizes: "100vw",
  src: "https://placeholdit.com/1920x1080/1a1a1a/dddddd",
  width: 1920,
  height: 1080,
};

const meta = {
  title: "Article/Immersive Article Hero",
  component: ArticleHeroImmersive,
} satisfies Meta<typeof ArticleHeroImmersive>;

export default meta;

export const Default: StoryObj<typeof ArticleHeroImmersive> = {
  render: (args) => <ArticleHeroImmersive {...args} />,
  parameters: { layout: "fullscreen" },
  args: {
    authors: [johnDoe],
    dek: "World Cup tourists are discovering the little secret of American abundance. We plan to keep sharing and defending it for a long time to come.",
    image: backgroundImage,
    mediaBadge: { durationLabel: "1:23", variant: "audio" },
    publishedLabel: "February 25, 2026 10:10 am",
    publicationDate: "2026-02-25T10:10:00Z",
    title: "Strengthen NATO, Don't Wreck It",
    topics: [
      {
        id: "politics-government",
        href: "/topics/politics-government",
        label: "Politics & Government",
      },
    ],
  },
};

export const WithArchiveBadge: StoryObj<typeof ArticleHeroImmersive> = {
  render: (args) => <ArticleHeroImmersive {...args} />,
  parameters: { layout: "fullscreen" },
  args: {
    ...Default.args,
    showArchiveBadge: true,
  },
};
