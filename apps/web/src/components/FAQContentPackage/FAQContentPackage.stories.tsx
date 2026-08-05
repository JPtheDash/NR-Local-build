import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { FAQContentPackage } from "@/components/FAQContentPackage/FAQContentPackage";
import { mockFaqContentPackage } from "@/components/FAQContentPackage/FAQContentPackage.mocks";

const meta = {
  title: "Blocks/FAQ Content Package",
  component: FAQContentPackage,
  tags: ["autodocs"],
  argTypes: {
    topSpacing: { control: "boolean" },
    items: { control: false },
    contact: { control: false },
  },
  args: { ...mockFaqContentPackage, topSpacing: true },
} satisfies Meta<typeof FAQContentPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutContactDetails: Story = {
  args: {
    ...mockFaqContentPackage,
    contact: { heading: "Still Need Help?" },
  },
};

export const WithoutTopSpacing: Story = {
  args: { ...mockFaqContentPackage, topSpacing: false },
};
