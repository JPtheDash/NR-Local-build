import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { articleFixture } from "@/components/ArticlePage/article-template.mocks";

import { ArticleTableOfContents } from "./ArticleTableOfContents";
import { buildTableOfContentsItems } from "./build-table-of-contents-items";

const meta = {
  title: "Article/Article Table of Contents",
  component: ArticleTableOfContents,
  parameters: {
    docs: {
      description: {
        component:
          "Renders a link to each h2 heading in the article body, with h3 headings nested beneath. The links are derived on the server so the body itself never reaches the client. A locked article passes `linked={false}`: the sections are named but not linked, because the headings they point at sit behind the paywall.",
      },
    },
  },
} satisfies Meta<typeof ArticleTableOfContents>;

export default meta;

type Story = StoryObj<typeof meta>;

const items = buildTableOfContentsItems(articleFixture.bodyCopy);

export const Default: Story = {
  args: {
    items,
    linked: true,
    className: "w-80",
  },
};

export const LockedArticle: Story = {
  args: {
    items,
    linked: false,
    className: "w-80",
  },
};
