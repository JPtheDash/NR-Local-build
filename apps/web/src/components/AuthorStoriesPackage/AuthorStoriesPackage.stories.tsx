import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AuthorStoriesPackage } from "@/components/AuthorStoriesPackage/AuthorStoriesPackage";
import type { ContentHit } from "@/lib/content-search/types";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";

const fixtureHits: ContentHit[] = Array.from({ length: 24 }, (_, index) => ({
  objectID: `article-${index + 1}`,
  title: `Darializa Avila Chevalier Is an Enemy of the American Creed (${index + 1})`,
  slug: `story-${index + 1}`,
  href: `/article/story-${index + 1}`,
  eyebrow: "NR Plus",
  dek: "Her vicious declarations are not something to be dismissed as mere youthful indiscretion.",
  authors: [
    {
      _id: "person-1",
      name: "Charles C. W. Cooke",
      href: "/author/charles-c-w-cooke",
    },
  ],
  publishedAt: new Date(Date.now() - (index + 1) * 3_600_000).toISOString(),
  image: {
    src: `https://picsum.photos/seed/nr-author-${index}/308/308`,
    alt: "",
    width: 308,
    height: 308,
  },
}));

const meta = {
  title: "Blocks/Author Stories Package",
  component: AuthorStoriesPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The author's chronological stories list with a newsletter and ad side rail on desktop.",
      },
    },
  },
  argTypes: {
    heading: { control: "text" },
    authorId: { control: "text" },
    newsletter: { control: false },
    createSearchClient: { control: false },
    className: { control: "text" },
  },
  args: {
    authorId: "person-1",
    heading: "Stories",
    createSearchClient: () =>
      createFixtureSearchClient(fixtureHits, { delayMs: 300 }),
    newsletter: {
      title: "Politics & Policy",
      frequencyLabel: "Weekly",
      description:
        "National Review's popular digest of current events, brought to you by the NR Editors.",
      image: { src: "https://picsum.photos/seed/newsletter/200/200" },
    },
  },
} satisfies Meta<typeof AuthorStoriesPackage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutNewsletter: Story = {
  args: { newsletter: undefined },
};
