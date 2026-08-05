import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { CheckoutPageSkeleton } from "@/components/CheckoutPage/CheckoutPageSkeleton";

const meta = {
  title: "CheckoutPage/CheckoutPageSkeleton",
  component: CheckoutPageSkeleton,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof CheckoutPageSkeleton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
