import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { BasicHeader } from "@/components/BasicHeader/BasicHeader";
import { OrderConfirmationPage } from "@/components/OrderConfirmationPage/OrderConfirmationPage";

const checkoutDecorator = (Story: React.ComponentType) => (
  <div className="bg-bg-base-primary min-h-screen overflow-y-auto">
    <BasicHeader />
    <Story />
  </div>
);

const meta = {
  title: "Pages/Order Confirmation",
  component: OrderConfirmationPage,
  decorators: [checkoutDecorator],
  args: {
    planName: "Print & NRPLUS Digital",
    planDescription: "A sentence about the plan or item",
    weeklyPrice: "$1.00",
    regularWeeklyPrice: "$2.50",
    discountLabel: "60% Discount Applied",
    salePriceUntil: "Sale price until: May 12, 2027",
    billingNote: "Billed annually",
    salesTaxNote: "Sales tax and shipping costs may apply",
    dueToday: "$52.00",
    savingsLabel: "You saved $78",
    isSubmitting: false,
    onPurchase: () => {},
  },
} satisfies Meta<typeof OrderConfirmationPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Loading: Story = {
  args: {
    isSubmitting: true,
  },
};

export const WithRemoveButton: Story = {
  args: {
    showRemoveButton: true,
    onRemove: () => {},
  },
};

export const BilledEvery4Weeks: Story = {
  args: {
    billingNote: "Billed every 4 weeks",
  },
};

export const WithoutDiscount: Story = {
  args: {
    regularWeeklyPrice: undefined,
    discountLabel: undefined,
    salePriceUntil: undefined,
    savingsLabel: undefined,
  },
};
