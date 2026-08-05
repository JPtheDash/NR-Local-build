import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ExpressCheckout } from "@/components/ExpressCheckout/ExpressCheckout";

const meta = {
  title: "Custom Components/Express Checkout",
  component: ExpressCheckout,
  decorators: [
    (Story) => (
      <div className="bg-bg-base-primary flex w-full justify-center p-6">
        <div className="w-full max-w-103">
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof ExpressCheckout>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Apple Pay, Google Pay, PayPal, and Amazon Pay buttons */
export const WalletButtonRow: Story = {};
