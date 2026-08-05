import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { CheckoutContextValue } from "@/hooks/use-checkout";

import { BasicHeader } from "@/components/BasicHeader/BasicHeader";
import { CheckoutContext } from "@/hooks/use-checkout";
import { CheckoutAccountEntryView } from "@/components/CheckoutPage/CheckoutAccountEntryView";

const checkoutDecorator = (Story: React.ComponentType) => (
  <div className="bg-bg-base-primary min-h-screen overflow-y-auto">
    <BasicHeader />
    <div className="flex flex-col items-center pt-10 pb-24 md:pb-12">
      <Story />
    </div>
  </div>
);

const contextDefaults: CheckoutContextValue = {
  step: "accountEntry",
  emailStatus: null,
  recognizedEmail: null,
  sessionToken: null,
  planName: "NRPLUS Digital Annual",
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
  title: "CheckoutPage/CheckoutAccountEntryView",
  component: CheckoutAccountEntryView,
  decorators: [checkoutDecorator],
} satisfies Meta<typeof CheckoutAccountEntryView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <CheckoutContext value={contextDefaults}>
      <CheckoutAccountEntryView />
    </CheckoutContext>
  ),
};

export const WithDiscount: Story = {
  render: () => (
    <CheckoutContext
      value={{ ...contextDefaults, discountLabel: "60% Discount Applied" }}
    >
      <CheckoutAccountEntryView />
    </CheckoutContext>
  ),
};
