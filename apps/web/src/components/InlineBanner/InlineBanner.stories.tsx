import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { InlineBanner } from "@/components/InlineBanner/InlineBanner";

const meta = {
  title: "Custom Components/Inline Banner",
  component: InlineBanner,
} satisfies Meta<typeof InlineBanner>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Payment form pricing summary banner */
export const CheckoutPricingSummary: Story = {
  args: {
    headline: "$1 a week billed $4 a month",
    footerNote: "Sales tax and shipping costs may apply",
  },
};

/** Cart item discount and billing details */
export const CartDiscountDetails: Story = {
  args: {
    headline: "20% Discount Applied",
    detail: "Sale price until: May 12, 2027 | Billed every 4 weeks",
    footerNote: "Sales tax and shipping costs may apply",
  },
};

/** Article side rail online-exclusive callout */
export const OnlineExclusive: Story = {
  args: {
    badgeLabel: "Online Exclusive",
    detail: "This story is available online ahead of the print edition.",
    variant: "onlineExclusive",
  },
};
