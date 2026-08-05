import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { SeriesListingHeaderDisplay } from "@/components/ListingHeader/SeriesListingHeaderDisplay";

import { mockDescription, mockSeriesLogo } from "./ListingHeader.mocks";

const meta = {
  title: "Blocks/Listing Header/Series",
  component: SeriesListingHeaderDisplay,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Listing header for anything that reads as a series. A section always uses it; an L1 topic uses it too once it owns a newsletter, which is why the follow target is narrowed to section or topic rather than assumed.",
      },
    },
  },
  argTypes: {
    targetType: { control: "inline-radio", options: ["section", "topic"] },
    targetId: { control: "text" },
    title: { control: "text" },
    logo: { control: false },
    description: { control: "text" },
    newsletterId: {
      control: "inline-radio",
      options: ["corner", "weekly", "morning-jolt", "the-daily"],
    },
    newsletterLabel: { control: "text" },
    className: { control: "text" },
  },
  args: {
    targetType: "section",
    targetId: "section-capital-matters",
    title: "Capital Matters",
    description: mockDescription,
    newsletterId: "corner",
    newsletterLabel: "Subscribe to Capital Matters Newsletter",
  },
} satisfies Meta<typeof SeriesListingHeaderDisplay>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithLogo: Story = {
  args: { logo: mockSeriesLogo },
};

export const WithoutNewsletter: Story = {
  args: { newsletterId: undefined, newsletterLabel: undefined },
};

/** The same layout serving an L1 topic — only the follow target differs. */
export const TopicSeries: Story = {
  args: {
    targetType: "topic",
    targetId: "topic-capital-matters",
    newsletterId: "weekly",
  },
};

export const WithoutDescription: Story = {
  args: { description: undefined },
};
