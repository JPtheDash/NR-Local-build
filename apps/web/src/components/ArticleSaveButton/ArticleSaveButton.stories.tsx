import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ArticleSaveButton } from "@/components/ArticleSaveButton/ArticleSaveButton";

const meta = {
  title: "Components/ArticleSaveButton",
  component: ArticleSaveButton,
  args: {
    articleId: "article-1",
    title: "An Enemy of the American Creed",
    variant: "list",
  },
} satisfies Meta<typeof ArticleSaveButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const List: Story = {};

export const Toolbar: Story = {
  args: { variant: "toolbar" },
};
