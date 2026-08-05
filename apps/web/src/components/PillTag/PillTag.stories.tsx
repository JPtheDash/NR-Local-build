import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { TagIcon } from "@/components/icons/tag";
import { PillTag } from "@/components/PillTag/PillTag";

const meta = {
  title: "Components/PillTag",
  component: PillTag,
  argTypes: {
    label: { control: "text" },
    removeLabel: { control: "text" },
  },
  args: {
    label: "Technology",
    icon: <TagIcon />,
    removeLabel: "Unfollow Technology",
    onRemove: fn(),
  },
} satisfies Meta<typeof PillTag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Topic: Story = {};

export const Author: Story = {
  args: {
    label: "Charles C. W. Cooke",
    icon: undefined,
    avatar: {
      src: "https://picsum.photos/seed/nr-author/48/48",
      alt: "",
      width: 48,
      height: 48,
    },
    removeLabel: "Unfollow Charles C. W. Cooke",
  },
};
