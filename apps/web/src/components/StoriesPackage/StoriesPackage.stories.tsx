import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ContentListing } from "@/components/ContentListing/ContentListing";
import { StoriesPackage } from "@/components/StoriesPackage/StoriesPackage";
import type { ContentHit } from "@/lib/content-search/types";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";

const fixtureHits: ContentHit[] = Array.from({ length: 12 }, (_, index) => ({
  objectID: `article-${index + 1}`,
  title: `The Justice Nobody Saw Coming (${index + 1})`,
  slug: `justice-nobody-saw-coming-${index + 1}`,
  href: `/bench-memos/justice-nobody-saw-coming-${index + 1}`,
  dek: "A review of the term's most consequential opinions.",
  authors: [{ _id: "person-1", name: "Ed Whelan", href: "/authors/ed-whelan" }],
}));

const meta = {
  title: "Blocks/Stories Package",
  component: StoriesPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The shared stories layout — a searchable listing beside a newsletter and ad rail. Author hubs and section hubs differ only in the listing passed as children.",
      },
    },
  },
  argTypes: {
    children: { control: false },
    newsletter: { control: false },
    className: { control: "text" },
    id: { control: "text" },
  },
  args: {
    children: (
      <ContentListing
        heading="Stories"
        hitsPerPage={6}
        indexName="stories-package-story"
        createSearchClient={() =>
          createFixtureSearchClient(fixtureHits, { delayMs: 300 })
        }
      />
    ),
    newsletter: {
      title: "Bench Memos",
      frequencyLabel: "Weekly",
      description:
        "National Review's home for legal and judicial commentary, from the NR Editors.",
      image: { src: "https://picsum.photos/seed/newsletter/200/200" },
    },
  },
} satisfies Meta<typeof StoriesPackage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutNewsletter: Story = {
  args: { newsletter: undefined },
};
