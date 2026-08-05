import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { NewsletterSubscribeCard } from "@/components/NewsletterSubscribeCard/NewsletterSubscribeCard";

const meta = {
  title: "Components/NewsletterSubscribeCard",
  component: NewsletterSubscribeCard,
  argTypes: {
    newsletterId: { control: "text" },
    size: { control: "select", options: ["lg", "md", "sm"] },
  },
  args: {
    newsletterId: "morning-jolt",
    title: "Morning Jolt",
    frequencyLabel: "Daily",
    description:
      "Jim Geraghty's take on politics and policy, in your inbox every weekday morning.",
    size: "lg",
    variant: "email",
    selected: true,
    showSelectControl: false,
  },
  render: (args) => (
    <div className="max-w-xl">
      <NewsletterSubscribeCard
        newsletterId={args.newsletterId}
        title={args.title}
        frequencyLabel={args.frequencyLabel}
        description={args.description}
        size={args.size}
        variant={args.variant}
        selected={args.selected}
        showSelectControl={args.showSelectControl}
      />
    </div>
  ),
} satisfies Meta<typeof NewsletterSubscribeCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EmailCapture: Story = {};

export const Compact: Story = {
  args: {
    size: "sm",
    variant: "default",
  },
};
