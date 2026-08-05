import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { PaymentGroup } from "@/components/ui/payment-method/payment-group";
import {
  RadioGroup,
  RadioGroupBadge,
  RadioGroupOption,
} from "@/components/ui/radio-group/radio-group";

const meta = {
  title: "Base Components/Radio Group",
  component: RadioGroup,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Radix radio group with CTDS styling. Always provide `aria-label` (or `aria-labelledby`) on RadioGroup. Pass `Badge` from `@/components/Badge/Badge` in the `badge` slot once available; badge text is linked with `aria-describedby`. Payment marks use accessible names via `PaymentGroup`. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    "aria-label": { control: "text" },
    className: { control: "text" },
    defaultValue: { control: "text" },
    disabled: { control: "boolean" },
    ref: { table: { disable: true } },
  },
  args: {
    "aria-label": "Example radio group",
    defaultValue: "option-2",
    disabled: false,
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <RadioGroup {...args}>
      <RadioGroupOption label="First option" value="option-1" />
      <RadioGroupOption label="Second option" value="option-2" />
      <RadioGroupOption label="Third option" value="option-3" />
    </RadioGroup>
  ),
};

export const WithBadge: Story = {
  render: (args) => (
    <RadioGroup {...args}>
      <RadioGroupOption
        badge={<RadioGroupBadge>Badge</RadioGroupBadge>}
        label="First option"
        value="option-1"
      />
      <RadioGroupOption
        badge={<RadioGroupBadge>Badge</RadioGroupBadge>}
        label="Second option"
        value="option-2"
      />
    </RadioGroup>
  ),
};

export const WithPaymentMethod: Story = {
  render: (args) => (
    <RadioGroup {...args}>
      <RadioGroupOption
        label="Credit and debit cards"
        paymentMethod={<PaymentGroup />}
        value="cards"
      />
      <RadioGroupOption
        label="Digital wallets"
        paymentMethod={
          <PaymentGroup brands={["applePay", "googlePay", "paypal"]} />
        }
        value="wallets"
      />
    </RadioGroup>
  ),
};

export const WithBadgeAndPaymentMethod: Story = {
  render: (args) => (
    <RadioGroup {...args}>
      <RadioGroupOption
        badge={<RadioGroupBadge>Badge</RadioGroupBadge>}
        label="Combined option"
        paymentMethod={<PaymentGroup />}
        value="combined"
      />
    </RadioGroup>
  ),
};

export const Disabled: Story = {
  args: {
    defaultValue: "option-1",
  },
  render: (args) => (
    <RadioGroup {...args}>
      <RadioGroupOption label="Available option" value="option-1" />
      <RadioGroupOption disabled label="Disabled option" value="option-2" />
    </RadioGroup>
  ),
};
