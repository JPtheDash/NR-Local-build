import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { NewsletterPromo } from "@/components/NewsletterPromo/NewsletterPromo";
import type { NewsletterPromoItem } from "@/components/NewsletterPromo/NewsletterPromo";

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
  title: "Blocks/Newsletter Promo",
  component: NewsletterPromo,
  parameters: {
    docs: {
      description: {
        component:
          "Multi-newsletter promo section in default, compact, or medium layout with optional top spacing. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    variant: { control: "select", options: ["default", "compact", "medium"] },
    viewAllHref: { control: "text" },
    topSpacing: { control: "boolean" },
    headingAs: { control: "select", options: ["h2", "h3", "h4"] },
    newsletters: { control: false },
    onSubscribe: { table: { disable: true } },
    ref: { table: { disable: true } },
  },
  args: {
    label: "Stay Informed",
    newsletters,
    variant: "default",
    topSpacing: true,
    viewAllHref: "/newsletters",
    onSubscribe: () => Promise.resolve(true),
  },
} satisfies Meta<typeof NewsletterPromo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Compact: Story = {
  args: {
    variant: "compact",
  },
};

export const Medium: Story = {
  args: {
    variant: "medium",
  },
};

export const NoTopSpacing: Story = {
  args: {
    topSpacing: false,
  },
};
