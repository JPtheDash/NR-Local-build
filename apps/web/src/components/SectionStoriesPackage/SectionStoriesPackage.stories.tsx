import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { SectionStoriesPackage } from "@/components/SectionStoriesPackage/SectionStoriesPackage";
import type { ContentHit } from "@/lib/content-search/types";
import { createFixtureSearchClient } from "@/lib/test/fixture-search-client";

const fixtureHits: ContentHit[] = Array.from({ length: 24 }, (_, index) => ({
  objectID: `article-${index + 1}`,
  title: `This Day in Liberal Judicial Activism—April ${index + 1}`,
  slug: `this-day-april-${index + 1}`,
  href: `/bench-memos/this-day-april-${index + 1}`,
  eyebrow: "Bench Memos",
  dek: "The Fourth Circuit's ruling leaves the injunction in place for now.",
  authors: [
    {
      _id: "person-1",
      name: "Ed Whelan",
      href: "/authors/ed-whelan",
    },
  ],
  publishedAt: new Date(Date.now() - (index + 1) * 3_600_000).toISOString(),
  image: {
    src: `https://picsum.photos/seed/nr-section-${index}/308/308`,
    alt: "",
    width: 308,
    height: 308,
  },
}));

const meta = {
  title: "Blocks/Section Stories Package",
  component: SectionStoriesPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The section's chronological stories list with a newsletter and ad side rail on desktop.",
      },
    },
  },
  argTypes: {
    heading: { control: "text" },
    sectionId: { control: "text" },
    newsletter: { control: false },
    createSearchClient: { control: false },
    className: { control: "text" },
  },
  args: {
    sectionId: "section-1",
    heading: "Stories",
    createSearchClient: () =>
      createFixtureSearchClient(fixtureHits, { delayMs: 300 }),
    newsletter: {
      title: "Bench Memos",
      frequencyLabel: "Weekly",
      description:
        "National Review's home for legal and judicial commentary, from the NR Editors.",
      image: { src: "https://picsum.photos/seed/newsletter/200/200" },
    },
  },
} satisfies Meta<typeof SectionStoriesPackage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutNewsletter: Story = {
  args: { newsletter: undefined },
};

export const NoStories: Story = {
  args: { createSearchClient: () => createFixtureSearchClient([]) },
};
