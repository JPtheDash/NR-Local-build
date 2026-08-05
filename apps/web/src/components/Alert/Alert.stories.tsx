import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Alert } from "./Alert";

const meta = {
  title: "Base Components/Alert",
  component: Alert,
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    message: "Your order has been confirmed. We've sent a confirmation email.",
    dismissLabel: "Dismiss alert",
  },
};
