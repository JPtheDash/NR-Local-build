import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { PaywallCreateAccountForm } from "./PaywallCreateAccountForm";

const meta = {
  title: "Article/Paywall Create Account Form",
  component: PaywallCreateAccountForm,
} satisfies Meta<typeof PaywallCreateAccountForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    headingText: "Create a free account, or log in to access this article",
  },
};
