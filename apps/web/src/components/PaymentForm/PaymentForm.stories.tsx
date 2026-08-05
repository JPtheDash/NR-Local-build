import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Elements, RecurlyProvider } from "@recurly/react-recurly";

import { PaymentForm } from "@/components/PaymentForm/PaymentForm";
import type { CheckoutContextValue } from "@/hooks/use-checkout";
import { CheckoutContext } from "@/hooks/use-checkout";

const storyContext: CheckoutContextValue = {
  step: "payment",
  emailStatus: null,
  recognizedEmail: null,
  sessionToken: null,
  planName: undefined,
  dueToday: undefined,
  dueTodayLoading: false,
  discountLabel: undefined,
  savedPaymentMethod: null,
  isPurchaseDisabled: false,
  show3DS: false,
  threeDSActionToken: null,
  alert: null,
  billingFirstName: null,
  billingLastName: null,
  billingEmail: "reader@example.com",
  countrySettings: {
    availableCountries: ["US"],
    defaultCountry: "US",
  },
  handleEmailLookup: () => Promise.resolve(),
  handleSignedIn: () => {},
  handleSignIn: () => {},
  handleLogOut: () => {},
  handlePurchase: () => {},
  handleShippingSubmit: () => {},
  handle3DSSuccess: () => {},
  handle3DSError: () => {},
};

const paymentFormDecorator = (Story: React.ComponentType) => {
  if (typeof window !== "undefined" && !("recurly" in window)) {
    (window as Record<string, unknown>).recurly = {};
  }

  return (
    <CheckoutContext value={storyContext}>
      <RecurlyProvider publicKey="storybook">
        <Elements>
          <div className="bg-bg-base-primary flex w-full justify-center p-6">
            <div className="w-full max-w-103">
              <Story />
            </div>
          </div>
        </Elements>
      </RecurlyProvider>
    </CheckoutContext>
  );
};

const meta = {
  title: "Custom Components/Payment Form",
  component: PaymentForm,
  args: {
    onPurchase: () => {},
    onChangePaymentMethod: () => {},
    onSkip: () => {},
  },
  decorators: [paymentFormDecorator],
} satisfies Meta<typeof PaymentForm>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 1 column checkout — express checkout, fields, pricing, purchase, legal */
export const ColumnOneFullCheckout: Story = {
  decorators: [
    (Story) => (
      <CheckoutContext value={{ ...storyContext, dueToday: "$8.35" }}>
        <Story />
      </CheckoutContext>
    ),
  ],
  args: {
    showExpressCheckout: true,
    showTotalPrice: true,
    showPurchaseButton: true,
    showLegalText: true,
    billingNote: "$1 a week billed $4 a month",
    salesTaxNote: "Sales tax and shipping costs may apply",
    billingFrequencyNote: "Billed every 4 weeks",
    savingsLabel: "You saved $50",
  },
};

/** 2 column checkout — express checkout and payment fields only */
export const ColumnTwoPaymentFieldsOnly: Story = {
  args: {
    showExpressCheckout: true,
    showTotalPrice: false,
    showPurchaseButton: false,
    showLegalText: false,
  },
};
