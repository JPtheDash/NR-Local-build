import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ArticleBody } from "./ArticleBody";
import { articleBodyValueFixture } from "./ArticleBody.mocks";

const meta = {
  title: "Article Body/Article Body",
  component: ArticleBody,
} satisfies Meta<typeof ArticleBody>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    value: articleBodyValueFixture,
    layout: "standard",
  },
};
