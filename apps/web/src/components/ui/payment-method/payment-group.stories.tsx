import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import {
  cardPaymentBrands,
  paymentBrands,
} from "@/components/ui/payment-method/payment-brands";
import { PaymentGroup } from "@/components/ui/payment-method/payment-group";

const meta = {
  title: "Custom Components/Payment Group",
  component: PaymentGroup,
  parameters: {
    docs: {
      description: {
        component:
          "Row of payment brand icons with accessible names for checkout and subscription flows. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    brands: { control: "check", options: [...paymentBrands] },
    ref: { table: { disable: true } },
  },
  args: {
    brands: [...paymentBrands],
  },
} satisfies Meta<typeof PaymentGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const CardsOnly: Story = {
  args: {
    brands: [...cardPaymentBrands],
  },
};
