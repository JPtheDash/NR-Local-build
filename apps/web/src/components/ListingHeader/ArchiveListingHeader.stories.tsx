import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ArchiveListingHeader } from "@/components/ListingHeader/ArchiveListingHeader";

import { mockDescription } from "./ListingHeader.mocks";

const meta = {
  title: "Blocks/Listing Header/Archive",
  component: ArchiveListingHeader,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Listing header for an archive: title and description only. An archive is not a follow target and has no sub-navigation, so it renders neither.",
      },
    },
  },
  argTypes: {
    title: { control: "text" },
    description: { control: "text" },
    className: { control: "text" },
  },
  args: {
    title: "70 Year Magazine Archive",
    description: mockDescription,
  },
} satisfies Meta<typeof ArchiveListingHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutDescription: Story = {
  args: { description: undefined },
};
