import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { NewsletterPromoContentPackage } from "@/components/NewsletterPromo/NewsletterPromoContentPackage";
import type { NewsletterPromoItem } from "@/components/NewsletterPromo/NewsletterPromo";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";

const newsletters: NewsletterPromoItem[] = [
  {
    id: "the-week",
    title: "The Week",
    frequency: "Weekly",
    description:
      "National Review's popular digest of current events, brought to you by the NR Editors.",
    image: { src: "/newsletters/The_Week.svg" },
  },
  {
    id: "the-morning-jolt",
    title: "The Morning Jolt",
    frequency: "Daily",
    description:
      "Jim Geraghty's daily politics newsletter keeps you up to speed on everything happening in the Beltway.",
    image: { src: "/newsletters/The_Morning_Jolt.svg" },
  },
  {
    id: "capital-matters",
    title: "Capital Matters",
    frequency: "Weekly",
    description:
      "National Review's economics and finance newsletter, edited by Andrew Stuttaford.",
    image: { src: "/newsletters/Capital_Matters.svg" },
  },
];

const meta = {
  title: "Blocks/Newsletter Promo Content Package",
  component: NewsletterPromoContentPackage,
  parameters: {
    docs: {
      description: {
        component:
          "CMS-driven Newsletter Promo: shows only newsletters the reader isn't subscribed to (up to 3), and renders nothing once they're subscribed to all of them. Use each story's follow state to preview those states.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    viewAllHref: { control: "text" },
    newsletters: { control: false },
  },
  args: {
    label: "Stay Informed",
    newsletters,
    viewAllHref: "/newsletters",
  },
} satisfies Meta<typeof NewsletterPromoContentPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const PartiallySubscribed: Story = {
  parameters: {
    followState: { ...EMPTY_FOLLOW_STATE, newsletters: { "the-week": true } },
  },
};
