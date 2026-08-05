import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { CartItemCard } from "@/components/CartItemCard/CartItemCard";
import type { CartItemCardProps } from "@/components/CartItemCard/CartItemCard";

const meta = {
  title: "Custom Components/Cart Item Card",
  component: CartItemCard,
} satisfies Meta<typeof CartItemCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Figma: CartItemCard — item=single, state=default */
const singleDefaultArgs: CartItemCardProps = {
  items: [
    {
      name: "NRPLUS Digital",
      description: "A sentence about the plan or item",
      lineLabel: "Weekly Price",
      price: "$2.50",
    },
  ],
  dueToday: "$10.00",
};

/** Figma: CartItemCard — item=single, state=discount */
const singleDiscountArgs: CartItemCardProps = {
  items: [
    {
      name: "NRPLUS Digital",
      description: "A sentence about the plan or item",
      lineLabel: "Weekly Price",
      price: "$1.00",
      regularPrice: "$2.50",
      discountLabel: "20% Discount Applied",
      salePriceUntil: "Sale price until: May 12, 2027",
      billingNote: "Billed every 4 weeks",
      salesTaxNote: "Sales tax and shipping costs may apply",
      showRemoveButton: true,
      onRemove: () => {},
    },
  ],
  dueToday: "$4.00",
  savingsLabel: "You saved $52.47",
};

/** Figma: CartItemCard — item=multiple, state=default */
const multipleDefaultArgs: CartItemCardProps = {
  items: [
    {
      name: "NRPLUS Digital",
      lineLabel: "Weekly Price",
      price: "$2.50",
    },
    {
      name: "Pay what you want",
      thumbnail: "donation",
      lineLabel: "Donation Price",
      price: "$200.00",
    },
  ],
  dueToday: "$210.00",
  savingsLabel: "You saved $52.47",
};

/** Figma: CartItemCard — item=multiple, state=discount */
const multipleDiscountArgs: CartItemCardProps = {
  items: [
    {
      name: "NRPLUS Digital",
      lineLabel: "Weekly Price",
      price: "$1.00",
      regularPrice: "$2.50",
      discountLabel: "60% Discount Applied",
      salePriceUntil: "Sale price until: May 12, 2027",
      billingNote: "Billed every 4 weeks",
      salesTaxNote: "Sales tax and shipping costs may apply",
    },
    {
      name: "Pay what you want",
      thumbnail: "donation",
      lineLabel: "Donation Price",
      price: "$200.00",
    },
  ],
  dueToday: "$204.00",
  savingsLabel: "You saved $52.47",
};

export const OneItemFullPrice: Story = {
  args: singleDefaultArgs,
};

export const OneItemWithDiscount: Story = {
  args: singleDiscountArgs,
};

export const TwoItemsFullPrice: Story = {
  args: multipleDefaultArgs,
};

export const TwoItemsWithDiscount: Story = {
  args: multipleDiscountArgs,
};
