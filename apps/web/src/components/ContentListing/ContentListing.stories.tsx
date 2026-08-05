import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ContentListing } from "@/components/ContentListing/ContentListing";
import type { ContentHit } from "@/lib/content-search/types";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";

const TITLES = [
  "An Enemy of the American Creed",
  "The Senate Weighs a New Budget Deal",
  "How the Court Reshaped the Docket",
  "Inside the Campaign's Final Stretch",
  "The Economics of the Energy Transition",
  "A Reader's Guide to the New Term",
];

const fixtureHits: ContentHit[] = Array.from({ length: 90 }, (_, index) => ({
  objectID: `article-${index + 1}`,
  title: `${TITLES[index % TITLES.length]} (${index + 1})`,
  slug: `story-${index + 1}`,
  href: `/article/story-${index + 1}`,
  eyebrow: index % 3 === 0 ? "NR Plus" : "Politics & Government",
  dek: "The victory declaration does not owe something to churches because more fables need to be explicated.",
  authors: [
    {
      _id: "person-1",
      name: "Charles C. W. Cooke",
      href: "/author/charles-c-w-cooke",
    },
  ],
  publishedAt: new Date(Date.now() - (index + 1) * 3_600_000).toISOString(),
  image: {
    src: `https://picsum.photos/seed/nr-${index}/308/308`,
    alt: "",
    width: 308,
    height: 308,
  },
}));

const meta = {
  title: "Components/ContentListing",
  component: ContentListing,
  argTypes: {
    heading: { control: "text" },
    hitsPerPage: { control: "number" },
    searchPlaceholder: { control: "text" },
  },
  args: {
    createSearchClient: () =>
      createFixtureSearchClient(fixtureHits, { delayMs: 300 }),
    indexName: "stories",
    heading: "Stories",
    hitsPerPage: 10,
  },
} satisfies Meta<typeof ContentListing>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SinglePage: Story = {
  args: {
    createSearchClient: () =>
      createFixtureSearchClient(fixtureHits.slice(0, 4)),
  },
};

export const Empty: Story = {
  args: {
    createSearchClient: () => createFixtureSearchClient([]),
  },
};
