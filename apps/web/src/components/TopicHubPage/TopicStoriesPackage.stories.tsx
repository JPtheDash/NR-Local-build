import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { TopicStoriesPackage } from "@/components/TopicHubPage/TopicStoriesPackage";
import type { ContentHit } from "@/lib/content-search/types";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";

const titles = [
  "Supreme Court Sides with Pregnancy Resource Center in Win for Pro-Life Donors",
  "Biden Officials Used Code Word 'Benghazi' to Conceal Discussion of Planned Parenthood Loans",
  "The War Has Destroyed the Iranian Economy",
  "DOJ Brings Second Indictment Against Former FBI Director James Comey",
  "Jimmy Kimmel Being Unfunny Isn't a Matter for Government",
  "Trump DOJ Brings a Second Bogus Comey Indictment",
];

const fixtureHits: ContentHit[] = Array.from({ length: 24 }, (_, index) => ({
  objectID: `article-${index + 1}`,
  title: `${titles[index % titles.length]} (${index + 1})`,
  slug: `story-${index + 1}`,
  href: `/news/story-${index + 1}`,
  eyebrow: "Politics & Government",
  dek: "Pre-persons and the law.",
  authors: [
    {
      _id: "person-1",
      name: "Brittany Bernstein",
      href: "/authors/brittany-bernstein",
    },
  ],
  publishedAt: new Date(Date.now() - (index + 1) * 3_600_000).toISOString(),
  image: {
    src: `https://picsum.photos/seed/nr-topic-${index}/308/308`,
    alt: "",
    width: 308,
    height: 308,
  },
}));

const meta = {
  title: "Blocks/Topic Stories Package",
  component: TopicStoriesPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The topic hub's stories list, with search and a sort control, plus a newsletter and ad side rail on desktop.",
      },
    },
  },
  argTypes: {
    heading: { control: "text" },
    topicId: { control: "text" },
    newsletter: { control: false },
    createSearchClient: { control: false },
    className: { control: "text" },
  },
  args: {
    topicId: "topic-1",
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
} satisfies Meta<typeof TopicStoriesPackage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutNewsletter: Story = {
  args: { newsletter: undefined },
};
