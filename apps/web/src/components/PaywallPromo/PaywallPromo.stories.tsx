import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { PaywallCreateAccountForm } from "@/components/ArticlePage/PaywallCreateAccountForm";

import { PaywallPromo } from "./PaywallPromo";

const meta = {
  title: "Custom Components/Paywall Promo",
  component: PaywallPromo,
} satisfies Meta<typeof PaywallPromo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    freeRemaining: 0,
    isSubscriber: false,
    image: {
      src: "https://placeholdit.com/122x135/dddddd/999999",
      width: 122,
      height: 135,
    },
    eyebrowLabel: "Exclusive Offer",
    title: "You have {{count}} free article remaining",
    description:
      "Support fearless conservative journalism. Unlock full access for 60% off.",
    primaryCta: { label: "Become a Member", href: "/subscribe" },
  },
};

export const CreateAccount: Story = {
  args: {
    freeRemaining: 0,
    isSubscriber: false,
    title: "Unlock unlimited access",
    primaryCta: { label: "See Subscription Offers", href: "/subscribe" },
    signInForm: (
      <PaywallCreateAccountForm headingText="Create a free account, or log in to access this article" />
    ),
  },
};
