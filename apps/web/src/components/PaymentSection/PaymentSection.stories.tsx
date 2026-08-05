import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { action } from "storybook/actions";

import { PaymentSection } from "@/components/PaymentSection/PaymentSection";

const meta = {
  title: "Custom Components/Payment Section",
  component: PaymentSection,
  args: {
    onPurchase: action("onPurchase"),
    onSkip: action("onSkip"),
    onChangePaymentMethod: action("onChangePaymentMethod"),
    isSubmitting: false,
  },
  decorators: [
    (Story) => (
      <div className="bg-bg-base-primary flex w-full justify-center p-6">
        <div className="w-full max-w-103">
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof PaymentSection>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Saved card note, purchase, skip, and legal agreement */
export const SavedCardPurchaseSkipLegal: Story = {
  args: {
    showPaymentMethod: true,
    cardLast4: "1234",
    showPurchaseButton: true,
    showSkipCta: true,
    showLegalText: true,
  },
};

/** Purchase and skip CTAs only */
export const PurchaseAndSkip: Story = {
  args: {
    showPaymentMethod: false,
    showPurchaseButton: true,
    showSkipCta: true,
    showLegalText: false,
  },
};
