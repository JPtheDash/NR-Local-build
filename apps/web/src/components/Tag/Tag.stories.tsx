import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Tag } from "@/components/Tag/Tag";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";

const meta = {
  title: "Base Components/Tag",
  component: Tag,
  parameters: {
    docs: {
      description: {
        component:
          "Pill-shaped label linking to a tag's listing page, with an optional follow toggle backed by the page-wide follow state. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    href: { control: "text" },
    id: { control: "text" },
    showFavoriteToggle: { control: "boolean" },
    targetType: {
      control: "select",
      options: ["author", "topic", "tag", "section", "article"],
    },
    className: { control: "text" },
  },
  args: {
    label: "Election Integrity",
    href: "/tags/election-integrity",
    targetType: "tag",
  },
} satisfies Meta<typeof Tag>;

export default meta;

type Story = StoryObj<typeof meta>;

export const LinkOnly: Story = {};

export const WithFollowToggle: Story = {
  args: {
    id: "tag-election-integrity",
    showFavoriteToggle: true,
  },
};

export const Following: Story = {
  args: {
    id: "tag-election-integrity",
    showFavoriteToggle: true,
  },
  parameters: {
    followState: { ...EMPTY_FOLLOW_STATE, tags: ["tag-election-integrity"] },
  },
};

export const TopicVariant: Story = {
  args: {
    label: "Election Integrity",
    href: "/topics/election-integrity",
    id: "topic-election-integrity",
    showFavoriteToggle: true,
    targetType: "topic",
  },
};
