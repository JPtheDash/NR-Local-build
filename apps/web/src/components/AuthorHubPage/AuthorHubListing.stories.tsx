import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AuthorHubListing } from "@/components/AuthorHubPage/AuthorHubListing";
import type { AuthorHit } from "@/lib/content-search/types";
import { createAuthorFixtureSearchClient } from "@/lib/test/author-fixture-search-client";

const names = [
  ["Luther Ray", "Abel"],
  ["Jonathan H.", "Adler"],
  ["M.D.", "Aeschliman"],
  ["Brian T.", "Allen"],
  ["Abigail", "Anthony"],
  ["Michael", "Austin"],
  ["David L.", "Bahnsen"],
  ["David", "Beckworth"],
  ["Michael Knox", "Beran"],
  ["Judson", "Berger"],
  ["Brittany", "Bernstein"],
  ["Jack", "Butler"],
] as const;

const fixtureHits: AuthorHit[] = names.map(([firstName, lastName], index) => ({
  objectID: `person-${index + 1}`,
  name: `${firstName} ${lastName}`,
  href: `/authors/${lastName.toLowerCase()}`,
  firstName,
  lastName,
  shortBio: `${firstName} ${lastName} is a contributor to National Review.`,
  image: {
    src: `https://picsum.photos/seed/nr-author-${index}/200/200`,
    alt: `${firstName} ${lastName}`,
    width: 200,
    height: 200,
  },
}));

const meta = {
  title: "Blocks/Author Hub Listing",
  component: AuthorHubListing,
  parameters: {
    docs: {
      description: {
        component:
          "The /authors directory list: name search, the All Authors filter, author rows, and an infinite-scroll Load More.",
      },
    },
  },
  argTypes: {
    createSearchClient: { control: false },
    inlineSlot: { control: false },
  },
  args: {
    createSearchClient: () =>
      createAuthorFixtureSearchClient(fixtureHits, { delayMs: 300 }),
  },
} satisfies Meta<typeof AuthorHubListing>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithInlineSlot: Story = {
  args: {
    inlineSlot: (
      <div className="bg-bg-base-tertiary flex h-62 items-center justify-center lg:hidden">
        Ad slot
      </div>
    ),
  },
};
