import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AuthorSocialQuotesPackage } from "@/components/AuthorSocialQuotesPackage/AuthorSocialQuotesPackage";

import { mockQuotes } from "./AuthorSocialQuotesPackage.mocks";

const meta = {
  title: "Blocks/Author Social Quotes Package",
  component: AuthorSocialQuotesPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Row of curated social quote cards, each linking to a related article. Scrolls horizontally on mobile.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    headingAs: { control: "select", options: ["h2", "h3", "h4"] },
    quotes: { control: false },
    className: { control: "text" },
  },
  args: {
    label: "From Social",
    quotes: mockQuotes,
  },
} satisfies Meta<typeof AuthorSocialQuotesPackage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const TwoQuotes: Story = {
  args: { quotes: mockQuotes.slice(0, 2) },
};
