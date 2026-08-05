import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";

import { NewsletterCard } from "@/components/NewsletterCard/NewsletterCard";
import type { NewsletterCardImage } from "@/components/NewsletterCard/NewsletterCardMedia";
import type { NewsletterCardSize } from "@/components/NewsletterCard/newsletter-card-variants";
import { cn } from "@/lib/cn";

const sampleDescription =
  "National Review’s popular digest of current events, brought to you by the NR Editors.";

const sampleDisclaimer =
  "By subscribing you agree to receive email communications from National Review.";

const theWeekCover = {
  src: "/newsletters/The_Week.svg",
} satisfies NewsletterCardImage;

const theMorningJoltCover = {
  src: "/newsletters/The_Morning_Jolt.svg",
} satisfies NewsletterCardImage;

const capitalMattersCover = {
  src: "/newsletters/Capital_Matters.svg",
} satisfies NewsletterCardImage;

const cardWidthClassName: Record<NewsletterCardSize, string> = {
  lg: "max-w-[298px]",
  md: "max-w-[350px]",
  sm: "max-w-[298px]",
};

const getCardWidthClassName = (size: NewsletterCardSize) => {
  if (size === "md") {
    return cardWidthClassName.md;
  }
  if (size === "sm") {
    return cardWidthClassName.sm;
  }
  return cardWidthClassName.lg;
};

const renderCard = (args: ComponentProps<typeof NewsletterCard>) => {
  const size = args.size ?? "lg";

  return (
    <NewsletterCard
      className={cn(getCardWidthClassName(size), args.className)}
      {...args}
    />
  );
};

const meta = {
  title: "Cards/Newsletter Card",
  component: NewsletterCard,
  parameters: {
    docs: {
      description: {
        component:
          "Newsletter signup card with circular select control or inline email field in lg, md, and sm sizes. Form fields use labeled inputs for accessible signup. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    title: { control: "text" },
    description: { control: "text" },
    frequencyLabel: { control: "text" },
    disclaimer: { control: "text" },
    variant: { control: "select", options: ["default", "email"] },
    image: { control: false },
    size: { control: "select", options: ["lg", "md", "sm"] },
    showSelectControl: { control: "boolean" },
    selectControlVariant: {
      control: "select",
      options: ["circular", "circular-add"],
    },
    selected: { control: "boolean" },
    defaultSelected: { control: "boolean" },
    defaultEmail: { control: "text" },
    emailLabel: { control: "text" },
    emailPlaceholder: { control: "text" },
    subscribeLabel: { control: "text" },
    subscribeStatus: { control: "select", options: ["idle", "success"] },
    successMessage: { control: "text" },
    onSelectedChange: { table: { disable: true } },
    onSubscribe: { table: { disable: true } },
    onEmailChange: { table: { disable: true } },
    ref: { table: { disable: true } },
    className: { control: "text" },
  },
  args: {
    title: "The Week",
    description: sampleDescription,
    frequencyLabel: "Weekly",
    image: theWeekCover,
    variant: "default",
    size: "lg",
    showSelectControl: true,
    selectControlVariant: "circular",
    defaultSelected: false,
    emailLabel: "Email",
    emailPlaceholder: "you@example.com",
    subscribeLabel: "Subscribe",
    subscribeStatus: "idle",
    successMessage: "You're subscribed!",
  },
} satisfies Meta<typeof NewsletterCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const DefaultLarge: Story = {
  args: {
    size: "lg",
    variant: "default",
  },
  render: renderCard,
};

export const DefaultSmall: Story = {
  args: {
    size: "sm",
    variant: "default",
  },
  render: renderCard,
};

export const TheMorningJolt: Story = {
  args: {
    title: "The Morning Jolt",
    image: theMorningJoltCover,
    frequencyLabel: "Daily",
  },
  render: renderCard,
};

export const CapitalMatters: Story = {
  args: {
    title: "Capital Matters",
    image: capitalMattersCover,
    frequencyLabel: "Weekly",
  },
  render: renderCard,
};

export const EmailFieldLargeSelected: Story = {
  args: {
    size: "lg",
    variant: "email",
    selected: true,
  },
  render: renderCard,
};

export const EmailFieldSmallSelected: Story = {
  args: {
    size: "sm",
    variant: "email",
    selected: true,
  },
  render: renderCard,
};

export const WithDisclaimer: Story = {
  args: {
    variant: "email",
    selected: true,
    disclaimer: sampleDisclaimer,
  },
  render: renderCard,
};

export const LoggedIn: Story = {
  args: {
    variant: "email",
    selected: true,
    defaultEmail: "reader@nationalreview.com",
  },
  render: renderCard,
};

export const Success: Story = {
  args: {
    variant: "email",
    selected: true,
    subscribeStatus: "success",
  },
  render: renderCard,
};

export const CircularAddSelectControl: Story = {
  args: {
    size: "lg",
    selectControlVariant: "circular-add",
  },
  render: renderCard,
};
