import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { SearchResultsPage } from "@/components/SearchResults/SearchResultsPage";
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

const AUTHOR_NAMES = [
  "Charles C. W. Cooke",
  "Rebeccah Heinrichs",
  "Kevin D. Williamson",
  "Rich Lowry",
  "Jim Geraghty",
];

const ARTICLE_TYPES = ["article", "video", "podcast"] as const;

const TOPIC_NAMES = [
  "Election Integrity",
  "Voter Fraud",
  "Election Reform",
  "Policy",
  "Voting Rights",
  "Democracy",
  "Election Security",
  "Primaries",
];

const fixtureHits: ContentHit[] = Array.from({ length: 36 }, (_, index) => ({
  objectID: `article-${index + 1}`,
  title: `${TITLES[index % TITLES.length]} (${index + 1})`,
  slug: `story-${index + 1}`,
  href: `/article/story-${index + 1}`,
  eyebrow: index % 3 === 0 ? "NR Plus" : "Politics & Government",
  dek: "The victory declaration does not owe something to churches because more fables need to be explicated.",
  authors: [
    {
      _id: AUTHOR_NAMES[index % AUTHOR_NAMES.length],
      name: AUTHOR_NAMES[index % AUTHOR_NAMES.length],
    },
  ],
  topics: [
    {
      _id: TOPIC_NAMES[index % TOPIC_NAMES.length],
      name: TOPIC_NAMES[index % TOPIC_NAMES.length],
    },
  ],
  // Spread across ~40 years so the date-range slider has a real span to demo.
  publishedAt: new Date(
    Date.now() - (index + 1) * 400 * 24 * 3_600_000,
  ).toISOString(),
  image: {
    src: `https://picsum.photos/seed/nr-search-${index}/308/308`,
    alt: "",
    width: 308,
    height: 308,
  },
  articleType: ARTICLE_TYPES[index % ARTICLE_TYPES.length],
}));

const meta = {
  title: "Pages/Search Results",
  component: SearchResultsPage,
  parameters: { layout: "fullscreen" },
  args: {
    indexName: "stories",
    createSearchClient: () => createFixtureSearchClient(fixtureHits),
  },
} satisfies Meta<typeof SearchResultsPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: {
    createSearchClient: () => createFixtureSearchClient([]),
  },
};

// A long delay holds the page in its loading state so the summary, authors, and
// results skeletons can be reviewed together.
export const Loading: Story = {
  args: {
    createSearchClient: () =>
      createFixtureSearchClient(fixtureHits, { delayMs: 100_000 }),
  },
};
