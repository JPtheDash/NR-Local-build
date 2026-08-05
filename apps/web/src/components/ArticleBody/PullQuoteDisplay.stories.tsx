import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { PullQuoteDisplay } from "./PullQuoteDisplay";

const meta = {
  title: "Article Body/Pull Quote",
  component: PullQuoteDisplay,
} satisfies Meta<typeof PullQuoteDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

const quote =
  "“What’s left to say? Trump-lovers and Trump-haters got what they wanted last night. Everybody went home happy, unless you were Virginia Governor Abigail Spanberger and you wanted to give your response.”";
const attribution = "Edward Martens";
const subCopy = "on Trump’s words during the State of Union";

export const Standard: Story = {
  args: {
    quote,
    attribution,
    subCopy,
    articleType: "standard",
  },
};

export const Immersive: Story = {
  args: {
    quote,
    attribution,
    subCopy,
    articleType: "immersive",
  },
};

export const WithoutAttribution: Story = {
  args: {
    quote,
    articleType: "standard",
  },
};
