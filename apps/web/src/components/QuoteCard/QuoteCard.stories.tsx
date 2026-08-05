import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";

import { QuoteCard } from "@/components/QuoteCard/QuoteCard";

const quoteCardStoryFrameWidth = "max-w-[298px]";

const sampleArticleAuthors = [
  {
    _id: "1",
    name: "First Last Name",
    href: "/author/first-last-name",
  },
] as const;

type QuoteCardStoryProps = ComponentProps<typeof QuoteCard>;

const renderQuoteCardInFrame = (args: QuoteCardStoryProps) => (
  <div className={quoteCardStoryFrameWidth}>
    <QuoteCard {...args} />
  </div>
);

const meta = {
  title: "Cards/Quote Card",
  component: QuoteCard,
  parameters: {
    docs: {
      description: {
        component:
          "Pull quote card linking to a source article, with optional thumbnail, in md and sm sizes. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["md", "sm"] },
    quote: { control: "text" },
    quoteAuthor: { control: "text" },
    articleTitle: { control: "text" },
    articleAuthors: { control: false },
    image: { control: false },
    link: { control: false },
    className: { control: "text" },
  },
  args: {
    size: "md",
    quote: "“A security win can look and feel like a loss”",
    quoteAuthor: "Andrew C. McCarthy",
    articleTitle: "Card Title Lorem Ipsum Dolor Sit Amet",
    bylineIntro: "by",
    articleAuthors: [...sampleArticleAuthors],
    link: {
      href: "/articles/sample",
    },
    image: {
      src: "https://placeholdit.com/80x80/dddddd/999999",
      alt: "Article thumbnail",
      width: 80,
      height: 80,
    },
  },
} satisfies Meta<typeof QuoteCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: renderQuoteCardInFrame,
};

export const Small: Story = {
  args: {
    size: "sm",
  },
  render: renderQuoteCardInFrame,
};

export const SmallWithoutImage: Story = {
  args: {
    size: "sm",
    image: undefined,
  },
  render: renderQuoteCardInFrame,
};
