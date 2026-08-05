import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { CollapsibleRibbonPromoBanner } from "@/components/CollapsibleRibbonPromoBanner/CollapsibleRibbonPromoBanner";

const defaultArgs = {
  headline:
    "Expanded title copy lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor",
  subCopy:
    "Want to read more? Create a free account to keep exploring National Review.",
  primaryCta: { label: "Create an account", href: "/sign-up" },
  secondaryCta: { label: "Or Sign In To Access", href: "/sign-in" },
  disclaimerHeadline: "Shared with you by a National Review subscriber.",
} as const;

const meta = {
  title: "Components/Collapsible Ribbon Promo Banner",
  component: CollapsibleRibbonPromoBanner,
  args: {
    ...defaultArgs,
    image: {
      src: "/images/promo-banner-illustration.png",
      width: 145,
      height: 161,
    },
  },
} satisfies Meta<typeof CollapsibleRibbonPromoBanner>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Ribbon without the optional promotional image */
export const WithoutImage: Story = {
  args: {
    ...defaultArgs,
    image: undefined,
  },
};
