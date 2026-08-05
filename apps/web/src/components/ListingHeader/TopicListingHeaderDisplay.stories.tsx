import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { TopicListingHeaderDisplay } from "@/components/ListingHeader/TopicListingHeaderDisplay";

import {
  mockL1Topic,
  mockSeriesLogo,
  mockSubTopics,
} from "./ListingHeader.mocks";

const meta = {
  title: "Blocks/Listing Header/Topic",
  component: TopicListingHeaderDisplay,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Listing header for an L1 topic. The sub-navigation lists the L1 topic first, then its L2s. Selecting an L2 makes it the subject: heading, description, follow target and the marked navigation entry all move together.",
      },
    },
  },
  argTypes: {
    topic: { control: false },
    subTopics: { control: false },
    selectedId: { control: "text" },
    navLabel: { control: "text" },
    className: { control: "text" },
  },
  args: {
    topic: mockL1Topic,
    subTopics: mockSubTopics,
    selectedId: mockL1Topic.id,
    navLabel: "Politics & Government topics",
  },
} satisfies Meta<typeof TopicListingHeaderDisplay>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SubTopicSelected: Story = {
  args: { selectedId: "topic-congress" },
};

export const WithLogo: Story = {
  args: {
    topic: {
      ...mockL1Topic,
      logo: { ...mockSeriesLogo, alt: "Politics & Government" },
    },
  },
};

export const WithoutSubTopics: Story = {
  args: { subTopics: [] },
};

export const WithoutDescription: Story = {
  args: { topic: { ...mockL1Topic, description: undefined } },
};
