import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { createAuthors } from "@/components/AuthorContentPackage/AuthorContentPackage.mocks";
import { SectionVoicesPackage } from "@/components/SectionVoicesPackage/SectionVoicesPackage";

const AUTHORS_PER_PAGE = 6;
const LAST_PAGE = 3;

/** Stands in for the section-authors route, one page behind the other. */
const fixturePage = (page: number) =>
  Promise.resolve(
    Response.json({
      authors: createAuthors(AUTHORS_PER_PAGE, page * AUTHORS_PER_PAGE),
      page,
      hasMore: page < LAST_PAGE,
    }),
  );

const meta = {
  title: "Blocks/Section Voices Package",
  component: SectionVoicesPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The section's authors, ordered by how recently each published in that section. Advancing the carousel appends the next page.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    sectionId: { control: "text" },
    searchPath: { control: "text" },
    initialHasMore: { control: "boolean" },
    initialAuthors: { control: false },
    fetchPage: { control: false },
  },
  args: {
    sectionId: "section-1",
    label: "Our Voices",
    searchPath: "/authors",
    initialAuthors: createAuthors(AUTHORS_PER_PAGE),
    initialHasMore: true,
    fetchPage: (_sectionId: string, page: number) => fixturePage(page),
  },
} satisfies Meta<typeof SectionVoicesPackage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** A section whose authors all arrived with the first render. */
export const NoFurtherPages: Story = {
  args: { initialHasMore: false },
};

/** The carousel keeps the authors it already has when a page fails. */
export const PageFails: Story = {
  args: {
    fetchPage: () =>
      Promise.resolve(new Response("upstream unavailable", { status: 500 })),
  },
};
