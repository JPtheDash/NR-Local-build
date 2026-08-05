/* eslint-disable better-tailwindcss/no-restricted-classes -- Pixel sizes are used for form previews, while forms otherwise are sized by their parent container */

import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { NewsletterForm } from "@/components/NewsletterForm/NewsletterForm";
import type { NewsletterFormSubscribeStatus } from "@/components/NewsletterForm/NewsletterForm";
import { cn } from "@/lib/cn";

const meta = {
  title: "Custom Components/Newsletter Form",
  component: NewsletterForm,
  parameters: {
    docs: {
      description: {
        component:
          "Email signup form showing selected newsletter count in default, compact and inline sizes. Inline is the only size that keeps the field label visible, because it names the newsletter being signed up for. Form fields use labeled inputs for accessible signup. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["default", "compact", "inline"] },
    selectedCount: { control: "number" },
    heading: { control: "text" },
    selectionLabel: { control: "text" },
    disclaimer: { control: "text" },
    emailLabel: { control: "text" },
    emailPlaceholder: { control: "text" },
    subscribeLabel: { control: "text" },
    subscribeStatus: {
      control: "select",
      options: ["idle", "success"] satisfies NewsletterFormSubscribeStatus[],
    },
    onSubscribe: { table: { disable: true } },
    onEmailChange: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: {
    size: "default",
    selectedCount: 1,
    subscribeStatus: "idle",
  },
  decorators: [
    (Story) => (
      <div className="p-10">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NewsletterForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { size: "default", className: "max-w-[298px]" },
};

export const Compact: Story = {
  args: { size: "compact", className: "max-w-[346px]" },
};

export const SubscribedDefault: Story = {
  args: {
    size: "default",
    className: "max-w-[298px]",
    subscribeStatus: "success",
  },
};

export const SubscribedCompact: Story = {
  args: {
    size: "compact",
    className: "max-w-[346px]",
    subscribeStatus: "success",
  },
};

export const TypingDefault: Story = {
  args: {
    size: "default",
    className: "max-w-[298px]",
    defaultEmail: "email@example.com",
  },
};

export const TypingCompact: Story = {
  args: {
    size: "compact",
    className: "max-w-[346px]",
    defaultEmail: "email@example.com",
  },
};

export const AllStates: Story = {
  render: () => (
    <div className="flex flex-col gap-16">
      <div>
        <p
          className={cn("mb-6", "label-md-medium", "text-text-base-secondary")}
        >
          Default
        </p>
        <div className="grid grid-cols-[repeat(3,minmax(0,298px))] items-start gap-10">
          <NewsletterForm className="max-w-[298px]" size="default" />
          <NewsletterForm
            className="max-w-[298px]"
            defaultEmail="email@example.com"
            size="default"
          />
          <NewsletterForm
            className="max-w-[298px]"
            size="default"
            subscribeStatus="success"
          />
        </div>
      </div>
      <div>
        <p
          className={cn("mb-6", "label-md-medium", "text-text-base-secondary")}
        >
          Compact
        </p>
        <div className="flex flex-col gap-10">
          <NewsletterForm className="max-w-[346px]" size="compact" />
          <NewsletterForm
            className="max-w-[346px]"
            defaultEmail="email@example.com"
            size="compact"
          />
          <NewsletterForm
            className="max-w-[346px]"
            size="compact"
            subscribeStatus="success"
          />
        </div>
      </div>
    </div>
  ),
};

/** Inline keeps its field label visible and stacks the button below the input until lg. */
export const Inline: Story = {
  args: {
    size: "inline",
    emailLabel: "Subscribe to Capital Matters Newsletter",
  },
};

export const InlineSubscribed: Story = {
  args: {
    size: "inline",
    emailLabel: "Subscribe to Capital Matters Newsletter",
    subscribeStatus: "success",
  },
};
