import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AccountPromoBanner } from "@/components/AccountPromoBanner/AccountPromoBanner";

const meta = {
  title: "Components/Account Promo Banner",
  component: AccountPromoBanner,
  args: {
    headline: "Upgrade to NR Plus",
    subtitle: "Unlock 70 years of journalism. From $19.99/month.",
    cta: { label: "Unlock Archive", href: "/subscribe" },
    background: "information",
  },
} satisfies Meta<typeof AccountPromoBanner>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const PromoBackground: Story = {
  args: {
    background: "promo",
  },
};
