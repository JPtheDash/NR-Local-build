import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { TopicListContentPackage } from "@/components/TopicListContentPackage/TopicListContentPackage";
import {
  createTopicListTopics,
  mockTopicListPackage,
} from "@/components/TopicListContentPackage/TopicListContentPackage.mocks";
import type {
  Topic,
  TopicList,
} from "@/components/TopicListContentPackage/topic-list-content-package-types";

const placeholderFeaturedImage = {
  alt: "Featured article placeholder",
  height: 90,
  src: "https://placeholdit.com/160x90/dddddd/999999",
  width: 160,
};

const withPlaceholderImages = (topics: TopicList): TopicList => {
  const nextTopics = topics.map((topic): Topic => ({
    ...topic,
    primary: {
      ...topic.primary,
      image: placeholderFeaturedImage,
    },
  }));

  return nextTopics as unknown as TopicList;
};

const packageArgs = {
  ...mockTopicListPackage,
  topics: withPlaceholderImages(mockTopicListPackage.topics),
  topSpacing: true,
};

const meta = {
  title: "Blocks/Topic List Content Package",
  component: TopicListContentPackage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  argTypes: {
    topSpacing: { control: "boolean" },
    topics: { control: false },
  },
  args: packageArgs,
} satisfies Meta<typeof TopicListContentPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: packageArgs,
  render: (args) => <TopicListContentPackage {...args} />,
};

export const WithoutTopSpacing: Story = {
  args: {
    ...packageArgs,
    topSpacing: false,
  },
  render: (args) => <TopicListContentPackage {...args} />,
};

export const TwoTopics: Story = {
  args: {
    ...packageArgs,
    topics: withPlaceholderImages(createTopicListTopics("pair", 2)),
  },
  render: (args) => <TopicListContentPackage {...args} />,
};
