import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { CommentsCountBadge } from "@/components/CommentsSection/CommentsCountBadge";

const meta = {
  title: "Custom Components/Comments Count Badge",
  component: CommentsCountBadge,
  parameters: {
    docs: {
      description: {
        component:
          "Comment count pill shown beside the comments heading and on article list cards. The number is injected by the Viafoura widget, so it stays empty outside a Viafoura-provisioned domain and on articles with no comments yet.",
      },
    },
  },
  args: {
    containerId: "storybook-comments-demo",
  },
} satisfies Meta<typeof CommentsCountBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
