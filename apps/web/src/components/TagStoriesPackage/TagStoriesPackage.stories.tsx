import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { TagStoriesPackage } from "@/components/TagStoriesPackage/TagStoriesPackage";
import type { ContentHit } from "@/lib/content-search/types";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";

const fixtureHits: ContentHit[] = Array.from({ length: 24 }, (_, index) => ({
  objectID: `article-${index + 1}`,
  title: `Darializa Avila Chevalier Is an Enemy of the American Creed (${index + 1})`,
  slug: `story-${index + 1}`,
  href: `/news/story-${index + 1}`,
  eyebrow: "NR Plus",
  dek: "Her vicious declarations are not something to be dismissed as mere youthful indiscretion.",
  authors: [
    {
      _id: "person-1",
      name: "Charles C. W. Cooke",
      href: "/authors/charles-c-w-cooke",
    },
  ],
  publishedAt: new Date(Date.now() - (index + 1) * 3_600_000).toISOString(),
  image: {
    src: `https://picsum.photos/seed/nr-tag-${index}/308/308`,
    alt: "",
    width: 308,
    height: 308,
  },
}));

const meta = {
  title: "Blocks/Tag Stories Package",
  component: TagStoriesPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The tag hub's searchable, sortable stories list. On desktop a side rail carries the newsletter and a portrait ad; below the desktop breakpoint that content moves inline — the newsletter after the second story and the ad after the fourth.",
      },
    },
  },
  argTypes: {
    heading: { control: "text" },
    slug: { control: "text" },
    newsletter: { control: false },
    createSearchClient: { control: false },
    className: { control: "text" },
  },
  args: {
    slug: "donald-trump",
    heading: "Stories",
    createSearchClient: () =>
      createFixtureSearchClient(fixtureHits, { delayMs: 300 }),
    newsletter: {
      title: "Politics & Policy",
      frequencyLabel: "Weekly",
      description:
        "National Review's popular digest of current events, brought to you by the NR Editors.",
      image: { src: "https://picsum.photos/seed/newsletter/200/200" },
      newsletterId: "weekly",
    },
  },
} satisfies Meta<typeof TagStoriesPackage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** A newsletter whose Newsletter ID is unknown cannot be subscribed to. */
export const NewsletterWithoutSubscribe: Story = {
  args: {
    newsletter: {
      title: "Politics & Policy",
      frequencyLabel: "Weekly",
      description:
        "National Review's popular digest of current events, brought to you by the NR Editors.",
      image: { src: "https://picsum.photos/seed/newsletter/200/200" },
    },
  },
};

export const WithoutNewsletter: Story = {
  args: { newsletter: undefined },
};

export const EmptyTag: Story = {
  args: { createSearchClient: () => createFixtureSearchClient([]) },
};
