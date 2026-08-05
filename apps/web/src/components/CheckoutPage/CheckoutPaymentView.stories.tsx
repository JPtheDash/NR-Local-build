import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { CheckoutContextValue } from "@/hooks/use-checkout";

import { BasicHeader } from "@/components/BasicHeader/BasicHeader";
import { CheckoutContext } from "@/hooks/use-checkout";
import { CheckoutPaymentView } from "@/components/CheckoutPage/CheckoutPaymentView";

const checkoutDecorator = (Story: React.ComponentType) => {
  if (typeof window !== "undefined" && !("recurly" in window)) {
    (window as Record<string, unknown>).recurly = {};
  }

  return (
    <div className="bg-bg-base-primary min-h-screen overflow-y-auto">
      <BasicHeader />
      <div className="flex w-full flex-col items-center px-5 py-6 md:py-16">
        <Story />
      </div>
    </div>
  );
};

const contextDefaults: CheckoutContextValue = {
  step: "payment",
  emailStatus: "not-recognized",
  recognizedEmail: null,
  sessionToken: null,
  planName: "NRPLUS Digital Annual",
  dueToday: "$29.99",
  dueTodayLoading: false,
  discountLabel: undefined,
  savedPaymentMethod: null,
  isPurchaseDisabled: false,
  show3DS: false,
  threeDSActionToken: null,
  alert: null,
  billingFirstName: null,
  billingLastName: null,
  billingEmail: null,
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

const meta = {
  title: "CheckoutPage/CheckoutPaymentView",
  component: CheckoutPaymentView,
  decorators: [checkoutDecorator],
} satisfies Meta<typeof CheckoutPaymentView>;

export default meta;

type Story = StoryObj<typeof meta>;

// New user — email not found in Clerk, no sign-in prompt
export const NewUser: Story = {
  render: () => (
    <CheckoutContext value={contextDefaults}>
      <CheckoutPaymentView />
    </CheckoutContext>
  ),
};

// Returning user — email recognised in Clerk, shows "Already have an account? Sign in"
export const ReturningUser: Story = {
  render: () => (
    <CheckoutContext value={{ ...contextDefaults, emailStatus: "recognized" }}>
      <CheckoutPaymentView />
    </CheckoutContext>
  ),
};

// Authenticated — signed in via password or SSO, shows Log out button
export const SignedIn: Story = {
  render: () => (
    <CheckoutContext value={{ ...contextDefaults, emailStatus: "signed-in" }}>
      <CheckoutPaymentView />
    </CheckoutContext>
  ),
};

export const WithDiscount: Story = {
  render: () => (
    <CheckoutContext
      value={{
        ...contextDefaults,
        discountLabel: "60% Discount Applied",
        dueToday: "$12.00",
      }}
    >
      <CheckoutPaymentView />
    </CheckoutContext>
  ),
};

export const WithPaymentError: Story = {
  render: () => (
    <CheckoutContext
      value={{
        ...contextDefaults,
        alert: { variant: "declined", message: "Your card was declined." },
      }}
    >
      <CheckoutPaymentView />
    </CheckoutContext>
  ),
};

export const PurchaseDisabled: Story = {
  render: () => (
    <CheckoutContext value={{ ...contextDefaults, isPurchaseDisabled: true }}>
      <CheckoutPaymentView />
    </CheckoutContext>
  ),
};
