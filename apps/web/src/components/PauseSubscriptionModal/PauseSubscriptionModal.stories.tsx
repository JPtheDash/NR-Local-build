import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { PauseSubscriptionModal } from "@/components/PauseSubscriptionModal/PauseSubscriptionModal";

const meta = {
  title: "Custom Components/Pause Subscription Modal",
  component: PauseSubscriptionModal,
  parameters: {
    docs: {
      description: {
        component:
          "Modal for selecting a subscription pause duration. Desktop (1440+): options and CTAs share one horizontal row with right-aligned actions. Mobile (320+): options stack vertically with a full-width confirm button and centered dismiss link.",
      },
    },
  },
  argTypes: {
    onConfirmPause: { table: { disable: true } },
    onOpenChange: { table: { disable: true } },
    children: { table: { disable: true } },
  },
} satisfies Meta<typeof PauseSubscriptionModal>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    defaultOpen: true,
  },
};
