import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { TagListingHeader } from "@/components/ListingHeader/TagListingHeader";

const meta = {
  title: "Blocks/Listing Header/Tag",
  component: TagListingHeader,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Listing header for a tag hub: the tag label and a follow control. A tag is an inline value on articles rather than a document, so it carries no description or sub-navigation.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    slug: { control: "text" },
    className: { control: "text" },
  },
  args: {
    label: "Donald Trump",
    slug: "donald-trump",
  },
} satisfies Meta<typeof TagListingHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongLabel: Story = {
  args: {
    label: "Foreign Affairs & National Security",
    slug: "foreign-affairs-national-security",
  },
};
