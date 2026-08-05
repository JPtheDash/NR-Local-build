import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AccountProvider } from "@/components/AccountProvider/AccountProvider";
import { AccountSummary } from "@/components/AccountSummary/AccountSummary";
import {
  mockPromoBanner,
  mockSubscription,
} from "@/components/AccountSummary/AccountSummary.mocks";

const meta = {
  title: "Custom Components/Account Summary",
  component: AccountSummary,
  decorators: [
    (Story) => (
      <AccountProvider
        initialPromoBanner={mockPromoBanner}
        initialSubscription={mockSubscription}
      >
        <div className="bg-bg-base-tertiary py-6">
          <Story />
        </div>
      </AccountProvider>
    ),
  ],
} satisfies Meta<typeof AccountSummary>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutPromoBanner: Story = {
  decorators: [
    (Story) => (
      <AccountProvider
        initialPromoBanner={null}
        initialSubscription={mockSubscription}
      >
        <div className="bg-bg-base-tertiary py-6">
          <Story />
        </div>
      </AccountProvider>
    ),
  ],
};
