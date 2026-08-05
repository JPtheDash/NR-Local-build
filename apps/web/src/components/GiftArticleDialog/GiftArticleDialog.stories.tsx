import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "@/components/Button/Button";
import { GiftIcon } from "@/components/icons/gift";

import { GiftArticleDialog } from "./GiftArticleDialog";

const meta = {
  title: "Article/Gift Article Dialog",
  component: GiftArticleDialog,
  args: {
    articleId: "article-2f6a1c9b",
    articlePath: "/politics/an-example-article",
    title: "An Example National Review Article",
    children: (
      <Button variant="secondary" size="lg" leftIcon={<GiftIcon />}>
        Gift
      </Button>
    ),
  },
} satisfies Meta<typeof GiftArticleDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
