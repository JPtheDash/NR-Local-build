import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ShareArticle } from "@/components/ShareArticle/ShareArticle";

const meta = {
  title: "Article Body/Share Article",
  component: ShareArticle,
  args: {
    url: "https://www.nationalreview.com/2026/07/example-article",
    title: "An Example National Review Article",
  },
} satisfies Meta<typeof ShareArticle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { variant: "label" },
};

export const Popover: Story = {
  args: { variant: "tooltip" },
};
