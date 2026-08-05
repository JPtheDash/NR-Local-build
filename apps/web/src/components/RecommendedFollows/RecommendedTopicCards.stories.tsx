import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { RecommendedTopicCards } from "@/components/RecommendedFollows/RecommendedTopicCards";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";

const meta = {
  title: "Components/RecommendedFollows/RecommendedTopicCards",
  component: RecommendedTopicCards,
  argTypes: {
    heading: { control: "text" },
  },
  args: {
    heading: "Recommended Topics",
    manageFeedHref: "/me/manage",
    entities: [
      {
        targetType: "topic",
        targetId: "topic-politics",
        title: "Politics & Government",
        subtitle: "Elections, Congress, and the White House",
      },
      {
        targetType: "topic",
        targetId: "topic-economy",
        title: "Economy & Business",
        subtitle: "Markets, trade, and fiscal policy",
      },
      {
        targetType: "topic",
        targetId: "topic-iran",
        title: "Iran War",
        subtitle: "The latest from the conflict",
      },
    ],
  },
} satisfies Meta<typeof RecommendedTopicCards>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutManageFeed: Story = {
  args: { manageFeedHref: undefined },
};

export const OneAlreadyFollowed: Story = {
  parameters: {
    followState: { ...EMPTY_FOLLOW_STATE, topics: ["topic-politics"] },
  },
};
