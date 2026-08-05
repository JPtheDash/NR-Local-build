import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { NewsletterSubscribeForm } from "@/components/NewsletterSubscribeForm/NewsletterSubscribeForm";

const meta = {
  title: "Custom Components/Newsletter Subscribe Form",
  component: NewsletterSubscribeForm,
  parameters: {
    docs: {
      description: {
        component:
          "NewsletterForm wired to the public email-capture endpoint. `newsletterId` is the newsletter's Newsletter ID — the closed-set field a subscription is keyed on, never the Sanity document `_id`.",
      },
    },
  },
  argTypes: {
    newsletterId: {
      control: "inline-radio",
      options: ["corner", "weekly", "morning-jolt", "the-daily"],
    },
    size: { control: "select", options: ["default", "compact", "inline"] },
    emailLabel: { control: "text" },
    className: { table: { disable: true } },
  },
  args: {
    newsletterId: "corner",
    size: "inline",
    emailLabel: "Subscribe to Capital Matters Newsletter",
  },
  decorators: [
    (Story) => (
      <div className="p-10">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NewsletterSubscribeForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const CompactSize: Story = {
  args: { size: "compact", emailLabel: undefined },
};
