import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ShippingForm } from "./ShippingForm";

const meta = {
  title: "Custom Components/Shipping Form",
  component: ShippingForm,
  decorators: [
    (Story) => (
      <div className="bg-bg-base-primary flex w-full justify-center p-6">
        <div className="w-full max-w-103">
          <Story />
        </div>
      </div>
    ),
  ],
  args: {
    countrySettings: {
      availableCountries: ["US"],
      defaultCountry: "US",
    },
    onSubmit: () => {},
  },
} satisfies Meta<typeof ShippingForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const UnitedStatesAndCanada: Story = {
  args: {
    countrySettings: {
      availableCountries: ["US", "CA"],
      defaultCountry: "US",
    },
  },
};

export const UsCanadaAndUnitedKingdom: Story = {
  args: {
    countrySettings: {
      availableCountries: ["US", "CA", "GB"],
      defaultCountry: "US",
    },
  },
};
