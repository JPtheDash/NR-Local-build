import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { FeedTabPanel } from "@/components/FeedPage/FeedTabPanel";
import type { ContentHit } from "@/lib/content-search/types";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";

const AUTHOR_NAMES = [
  "Charles C. W. Cooke",
  "Rebeccah Heinrichs",
  "Kevin D. Williamson",
];

const ARTICLE_TYPES = ["article", "video", "podcast"] as const;

const fixtureHits: ContentHit[] = Array.from({ length: 60 }, (_, index) => ({
  objectID: `article-${index + 1}`,
  title: `An Enemy of the American Creed (${index + 1})`,
  slug: `story-${index + 1}`,
  href: `/article/story-${index + 1}`,
  eyebrow: "NR Plus",
  dek: "The victory declaration does not owe something to churches because more fables need to be explicated.",
  authors: [
    {
      _id: `person-${(index % AUTHOR_NAMES.length) + 1}`,
      name: AUTHOR_NAMES[index % AUTHOR_NAMES.length],
      href: "/author/charles-c-w-cooke",
    },
  ],
  publishedAt: new Date(Date.now() - (index + 1) * 3_600_000).toISOString(),
  image: {
    src: `https://picsum.photos/seed/nr-feed-${index}/308/308`,
    alt: "",
    width: 308,
    height: 308,
  },
  articleType: ARTICLE_TYPES[index % ARTICLE_TYPES.length],
}));

const meta = {
  title: "Pages/FeedTabPanel",
  component: FeedTabPanel,
  args: {
    heading: "Stories",
    createSearchClient: () =>
      createFixtureSearchClient(fixtureHits, { delayMs: 300 }),
  },
} satisfies Meta<typeof FeedTabPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const YourFeed: Story = {
  args: { tab: "feed" },
};

export const TheLatest: Story = {
  args: { tab: "latest" },
};

export const SavedArticles: Story = {
  args: { tab: "saved" },
};

export const ManageFollowingTab: Story = {
  args: { tab: "manage" },
};
