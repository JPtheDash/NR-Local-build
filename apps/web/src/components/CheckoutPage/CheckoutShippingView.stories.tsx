import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { BasicHeader } from "@/components/BasicHeader/BasicHeader";

import { CheckoutShippingView } from "./CheckoutShippingView";

const checkoutDecorator = (Story: React.ComponentType) => (
  <div className="bg-bg-base-primary min-h-screen overflow-y-auto">
    <BasicHeader />
    <div className="flex w-full flex-col items-center px-5 py-6 md:py-16">
      <Story />
    </div>
  </div>
);

const meta = {
  title: "CheckoutPage/Checkout Shipping View",
  component: CheckoutShippingView,
  decorators: [checkoutDecorator],
  args: {
    planName: "NRPLUS Digital Monthly",
    countrySettings: {
      availableCountries: ["US", "CA"],
      defaultCountry: "US",
    },
    onSignInClick: () => {},
    onLogOut: () => {},
    onContinue: () => {},
  },
} satisfies Meta<typeof CheckoutShippingView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const NotRecognized: Story = {
  args: {
    emailStatus: "not-recognized",
  },
};

export const Recognized: Story = {
  args: {
    emailStatus: "recognized",
  },
};

export const SignedIn: Story = {
  args: {
    emailStatus: "signed-in",
  },
};

export const WithDiscount: Story = {
  args: {
    emailStatus: "not-recognized",
    discountLabel: "60% Discount Applied",
  },
};

export const UnitedStatesOnly: Story = {
  args: {
    emailStatus: "signed-in",
    countrySettings: {
      availableCountries: ["US"],
      defaultCountry: "US",
    },
  },
};

export const UsCanadaAndUnitedKingdom: Story = {
  args: {
    emailStatus: "signed-in",
    countrySettings: {
      availableCountries: ["US", "CA", "GB"],
      defaultCountry: "US",
    },
  },
};
