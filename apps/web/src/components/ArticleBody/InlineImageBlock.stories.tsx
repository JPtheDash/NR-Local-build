import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { InlineImageBlock } from "./InlineImageBlock";

const image = {
  alt: "Voters filling out ballots at a polling station",
  sizes: "(min-width: 90rem) 60vw, 100vw",
  src: "https://placeholdit.com/800x450/dddddd/999999",
  width: 800,
  height: 450,
};

const meta = {
  title: "Article Body/Inline Image Block",
  component: InlineImageBlock,
} satisfies Meta<typeof InlineImageBlock>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WithCaption: Story = {
  args: {
    image,
    caption: "Voters cast their ballots on Election Day.",
  },
};

export const WithoutCaption: Story = {
  args: {
    image,
  },
};
