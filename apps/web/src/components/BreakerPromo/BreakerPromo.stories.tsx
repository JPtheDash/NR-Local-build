import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { BreakerPromo } from "@/components/BreakerPromo/BreakerPromo";

const storyPlaceholderImage = (width: number, height: number) => ({
  src: `https://placeholdit.com/${width}x${height}/dddddd/999999`,
  width,
  height,
});

const meta = {
  title: "Custom Components/Breaker Promo",
  component: BreakerPromo,
  parameters: {
    layout: "fullscreen",
  },
  args: {
    images: [storyPlaceholderImage(171, 190), storyPlaceholderImage(171, 190)],
    eyebrowLabel: "Exclusive Offer",
    title: "You have 0 free article remaining",
    description:
      "Support fearless conservative journalism. Unlock full access for 60% off.",
    primaryCta: { label: "Become a Member", href: "/sign-up" },
    secondaryCta: { label: "Or Sign In To Access", href: "/sign-in" },
  },
} satisfies Meta<typeof BreakerPromo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
