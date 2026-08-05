import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ManageFollowingDisplay } from "@/components/ManageFollowing/ManageFollowingDisplay";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";

const meta = {
  title: "Components/ManageFollowing",
  component: ManageFollowingDisplay,
  parameters: {
    followState: {
      ...EMPTY_FOLLOW_STATE,
      topics: ["topic-tech", "topic-climate", "topic-econ"],
      authors: ["person-1", "person-2"],
      tags: ["iran-war", "elections"],
    },
  },
  args: {
    topics: [
      { targetType: "topic", targetId: "topic-tech", title: "Technology" },
      { targetType: "topic", targetId: "topic-climate", title: "Climate" },
      { targetType: "topic", targetId: "topic-econ", title: "Economics" },
    ],
    authors: [
      {
        targetType: "author",
        targetId: "person-1",
        title: "Rebeccah Heinrichs",
        image: {
          src: "https://picsum.photos/seed/nr-rh/48/48",
          alt: "",
          width: 48,
          height: 48,
        },
      },
      {
        targetType: "author",
        targetId: "person-2",
        title: "Charles C. W. Cooke",
        image: {
          src: "https://picsum.photos/seed/nr-ccwc/48/48",
          alt: "",
          width: 48,
          height: 48,
        },
      },
    ],
    tags: [
      { targetType: "tag", targetId: "iran-war", title: "Iran War" },
      { targetType: "tag", targetId: "elections", title: "Elections" },
    ],
  },
} satisfies Meta<typeof ManageFollowingDisplay>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  parameters: { followState: EMPTY_FOLLOW_STATE },
  args: { topics: [], authors: [], tags: [] },
};
