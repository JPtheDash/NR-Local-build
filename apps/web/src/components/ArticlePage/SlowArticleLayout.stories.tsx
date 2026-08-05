import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { articleFixture } from "./article-template.mocks";
import { SlowArticleLayout } from "./SlowArticleLayout";

const meta = {
  title: "Article/Slow Article Layout",
  component: SlowArticleLayout,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof SlowArticleLayout>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    article: articleFixture,
    fetchOptions: { perspective: "published", stega: false },
    heroStyle: "slow",
    youMayAlsoLikeFlag: null,
    locked: false,
  },
};

export const Immersive: Story = {
  args: {
    article: articleFixture,
    fetchOptions: { perspective: "published", stega: false },
    heroStyle: "immersive",
    youMayAlsoLikeFlag: null,
    locked: false,
  },
};

export const Locked: Story = {
  args: {
    article: articleFixture,
    fetchOptions: { perspective: "published", stega: false },
    heroStyle: "slow",
    youMayAlsoLikeFlag: null,
    locked: true,
  },
};
