import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ArticleHeroCaption } from "./ArticleHeroCaption";

const meta = {
  title: "Article/Article Hero Caption",
  component: ArticleHeroCaption,
} satisfies Meta<typeof ArticleHeroCaption>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    caption:
      "A crowd gathers at a campaign rally as the sun sets over the stadium.",
  },
};
