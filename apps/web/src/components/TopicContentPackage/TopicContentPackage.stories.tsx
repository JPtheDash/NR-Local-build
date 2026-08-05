import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { TopicContentPackage } from "@/components/TopicContentPackage/TopicContentPackage";
import type { TopicContentPackageProps } from "@/components/TopicContentPackage/TopicContentPackage";
import {
  createSideArticles,
  mockFeatured,
  mockMediaCard,
  mockNewsletter,
  mockQuoteCard,
  mockQuoteLedQuoteCard,
  mockRelatedStories,
} from "./TopicContentPackage.mocks";

const defaultArgs = {
  label: "war with iran",
  featured: mockFeatured,
  mediaCard: mockMediaCard,
  newsletter: mockNewsletter,
  quoteCard: mockQuoteCard,
  relatedStories: mockRelatedStories,
  topSpacing: true,
};

const renderTopicContentPackage = (args: TopicContentPackageProps) => (
  <TopicContentPackage {...args} />
);

const meta = {
  title: "Blocks/Topic Content Package",
  component: TopicContentPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Topic section with featured story, media card, newsletter, quote card, and related stories in default and quote-led layouts. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    secondaryText: { control: "text" },
    topSpacing: { control: "boolean" },
    headingAs: { control: "select", options: ["h2", "h3", "h4"] },
    variant: { control: "select", options: ["default", "quote-led"] },
    featured: { control: false },
    mediaCard: { control: false },
    newsletter: { control: false },
    quoteCard: { control: false },
    relatedStories: { control: false },
  },
  args: defaultArgs,
} satisfies Meta<typeof TopicContentPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: defaultArgs,
  render: renderTopicContentPackage,
};

export const WithSecondaryText: Story = {
  args: {
    ...defaultArgs,
    secondaryText: "Decisions shaping America this week",
  },
  render: renderTopicContentPackage,
};

export const WithoutTopSpacing: Story = {
  args: {
    ...defaultArgs,
    topSpacing: false,
  },
  render: renderTopicContentPackage,
};

const quoteLedArgs = {
  label: "Scotus Mostus",
  mediaCard: mockMediaCard,
  newsletter: mockNewsletter,
  quoteCard: mockQuoteLedQuoteCard,
  secondaryText: "Decisions shaping America this week",
  sideArticles: createSideArticles(2, "scotus"),
  topSpacing: true,
  variant: "quote-led" as const,
};

export const QuoteLed: Story = {
  args: quoteLedArgs,
  render: renderTopicContentPackage,
};
