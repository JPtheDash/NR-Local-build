import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { articleFixture } from "./article-template.mocks";
import { FastArticleLayout } from "./FastArticleLayout";

const meta = {
  title: "Article/Fast Article Layout",
  component: FastArticleLayout,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof FastArticleLayout>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    article: articleFixture,
    fetchOptions: { perspective: "published", stega: false },
    recommendationsFlag: null,
    locked: false,
  },
};

export const Locked: Story = {
  args: {
    article: articleFixture,
    fetchOptions: { perspective: "published", stega: false },
    recommendationsFlag: null,
    locked: true,
  },
};
