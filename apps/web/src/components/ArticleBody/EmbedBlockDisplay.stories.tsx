import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { EmbedBlockDisplay } from "./EmbedBlockDisplay";

const meta = {
  title: "Article Body/Embed Block",
  component: EmbedBlockDisplay,
} satisfies Meta<typeof EmbedBlockDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

export const InfogramSnippet: Story = {
  args: {
    src: "https://e.infogram.com/49de10fc-fcd4-407f-ba89-c07a2600352c?src=embed",
    title: "Food Inflation May 2022",
    heightPx: 604,
  },
};

export const BareUrl: Story = {
  args: {
    src: "https://e.infogram.com/49de10fc-fcd4-407f-ba89-c07a2600352c?src=embed",
    title: "Embedded content",
    heightPx: 480,
  },
};
