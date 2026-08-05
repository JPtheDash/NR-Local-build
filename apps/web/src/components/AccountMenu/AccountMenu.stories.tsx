import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AccountMenu } from "@/components/AccountMenu/AccountMenu";
import { AccountProvider } from "@/components/AccountProvider/AccountProvider";
import { mockSubscription } from "@/components/AccountSummary/AccountSummary.mocks";

const meta = {
  title: "Base Components/Account Menu",
  component: AccountMenu,
  decorators: [
    (Story) => (
      <AccountProvider
        initialPromoBanner={null}
        initialSubscription={mockSubscription}
      >
        <Story />
      </AccountProvider>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          "Account management menu atom: user details, subscription badge, membership date, navigation list, and log out. On mobile, a More/Close control expands and collapses the list.",
      },
    },
  },
} satisfies Meta<typeof AccountMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
