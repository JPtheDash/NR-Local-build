import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";

import { SubscriptionCtaBlock } from "@/components/SubscriptionCtaBlock/SubscriptionCtaBlock";
import { cn } from "@/lib/cn";

const subscriptionCtaStoryFrameWidth = {
  medium: "max-w-[264px]",
  small: "max-w-[350px]",
} as const;

const storyPlaceholderImage = (width: number, height: number) => ({
  src: `https://placeholdit.com/${width}x${height}/dddddd/999999`,
  width,
  height,
});

type SubscriptionCtaBlockStoryProps = ComponentProps<
  typeof SubscriptionCtaBlock
>;

const renderMediumSubscriptionCta = (args: SubscriptionCtaBlockStoryProps) => (
  <div className={cn("mx-auto w-full", subscriptionCtaStoryFrameWidth.medium)}>
    <SubscriptionCtaBlock {...args} />
  </div>
);

const renderSmallSubscriptionCta = (args: SubscriptionCtaBlockStoryProps) => (
  <div className={cn("mx-auto w-full", subscriptionCtaStoryFrameWidth.small)}>
    <SubscriptionCtaBlock {...args} />
  </div>
);

const subscribeArgs: SubscriptionCtaBlockStoryProps = {
  text: "A better way to keep up with the news.",
  image: storyPlaceholderImage(172, 191),
  cta: {
    label: "Subscribe for $2 a week",
    href: "/subscribe",
  },
};

const meta = {
  title: "Custom Components/Subscription CTA Block",
  component: SubscriptionCtaBlock,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Subscribe or donate prompt for the Featured Hero recommended column. Medium (264px) stacks vertically; small (350px) places the illustration beside copy.",
      },
    },
  },
  argTypes: {
    text: { control: "text" },
    image: { control: false },
    cta: { control: "object" },
    size: {
      control: "radio",
      options: ["medium", "small"],
    },
  },
  args: subscribeArgs,
} satisfies Meta<typeof SubscriptionCtaBlock>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Medium: Story = {
  args: {
    size: "medium",
  },
  render: renderMediumSubscriptionCta,
};

export const Small: Story = {
  args: {
    size: "small",
    image: storyPlaceholderImage(122, 135),
  },
  render: renderSmallSubscriptionCta,
};

export const Donate: Story = {
  args: {
    size: "medium",
    text: "Support Fearless Journalism",
    image: storyPlaceholderImage(172, 191),
    cta: {
      label: "Donate to support NR",
      href: "/donate",
    },
  },
  render: renderMediumSubscriptionCta,
};
