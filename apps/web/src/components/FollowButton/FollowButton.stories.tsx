import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "@/components/Button/Button";
import { FollowButton } from "@/components/FollowButton/FollowButton";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";

const meta = {
  title: "Components/FollowButton",
  component: FollowButton,
  argTypes: {
    targetType: {
      control: "select",
      options: ["author", "topic", "tag", "section", "article"],
    },
    targetId: { control: "text" },
    name: { control: "text" },
    asChild: { control: "boolean" },
    size: { control: "select", options: ["sm", "md", "lg"] },
    className: { control: "text" },
  },
  args: {
    targetType: "author",
    targetId: "person-1",
    name: "Jane Smith",
  },
} satisfies Meta<typeof FollowButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NotFollowing: Story = {};

export const Following: Story = {
  parameters: {
    followState: { ...EMPTY_FOLLOW_STATE, authors: ["person-1"] },
  },
};

export const AsChild: Story = {
  args: {
    asChild: true,
    children: <Button size="sm" variant="secondary" />,
  },
};
