import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { FeedTabPanel } from "@/components/FeedPage/FeedTabPanel";
import { FeedShell } from "@/components/FeedPage/FeedShell";
import type { ContentHit } from "@/lib/content-search/types";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";

const fixtureHits: ContentHit[] = Array.from({ length: 60 }, (_, index) => ({
  objectID: `article-${index + 1}`,
  title: `An Enemy of the American Creed (${index + 1})`,
  slug: `story-${index + 1}`,
  href: `/article/story-${index + 1}`,
  eyebrow: "NR Plus",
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
    src: `https://picsum.photos/seed/nr-feed-${index}/308/308`,
    alt: "",
    width: 308,
    height: 308,
  },
}));

const createFixtureClient = () =>
  createFixtureSearchClient(fixtureHits, { delayMs: 300 });

const config = {
  title: "{{greeting}}, {{firstName}}",
  subtitle:
    "Stories chosen for you from the topics, authors, and tags you follow.",
  storiesHeading: "Stories",
  recommendedTopicsHeading: "Recommended Topics",
  recommendedAuthorsHeading: "Recommended Authors",
  recommendedTagsHeading: "Recommended Tags",
};

const recommendationsPromise = Promise.resolve({
  topics: [
    {
      targetType: "topic" as const,
      targetId: "topic-politics",
      title: "Politics & Government",
      subtitle: "Elections, Congress, and the White House",
    },
    {
      targetType: "topic" as const,
      targetId: "topic-economy",
      title: "Economy & Business",
      subtitle: "Markets, trade, and fiscal policy",
    },
    {
      targetType: "topic" as const,
      targetId: "topic-iran",
      title: "Iran War",
      subtitle: "The latest from the conflict",
    },
  ],
  authors: [
    {
      targetType: "author" as const,
      targetId: "person-1",
      title: "Charles C. W. Cooke",
      subtitle: "Senior Writer",
    },
    {
      targetType: "author" as const,
      targetId: "person-2",
      title: "Rebeccah Heinrichs",
      subtitle: "Contributor",
    },
  ],
  tags: [
    { targetType: "tag" as const, targetId: "iran-war", title: "Iran War" },
    { targetType: "tag" as const, targetId: "elections", title: "Elections" },
    { targetType: "tag" as const, targetId: "economics", title: "Economics" },
  ],
});

const meta = {
  title: "Pages/FeedShell",
  component: FeedShell,
  args: {
    config,
    activeTab: "feed",
    firstName: "Josh",
    recommendationsPromise,
    children: (
      <FeedTabPanel
        tab="feed"
        heading="Stories"
        createSearchClient={createFixtureClient}
      />
    ),
  },
} satisfies Meta<typeof FeedShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const YourFeed: Story = {};

export const TheLatest: Story = {
  args: {
    activeTab: "latest",
    children: (
      <FeedTabPanel
        tab="latest"
        heading="Stories"
        createSearchClient={createFixtureClient}
      />
    ),
  },
};

export const ManageFollowing: Story = {
  args: {
    activeTab: "manage",
    children: <FeedTabPanel tab="manage" heading="Stories" />,
  },
};
