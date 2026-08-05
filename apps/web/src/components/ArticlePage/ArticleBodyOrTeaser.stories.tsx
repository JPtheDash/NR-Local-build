import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ArticleBodyOrTeaser } from "./ArticleBodyOrTeaser";
import { articleFixture } from "./article-template.mocks";

const meta = {
  title: "Article/Article Body Or Teaser",
  component: ArticleBodyOrTeaser,
} satisfies Meta<typeof ArticleBodyOrTeaser>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Unlocked: Story = {
  args: {
    article: articleFixture,
    layout: "standard",
    locked: false,
    inlineRecirculation: [],
  },
};

export const Locked: Story = {
  args: {
    article: {
      ...articleFixture,
      accessLevel: {
        title: "NR Plus",
        entitlementCode: "dca",
        subscriptionLandingPageUrl: null,
        paywallBanner: null,
      },
    },
    layout: "standard",
    locked: true,
    inlineRecirculation: [],
  },
};
