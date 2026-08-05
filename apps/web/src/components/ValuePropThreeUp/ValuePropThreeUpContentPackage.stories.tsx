import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ValuePropThreeUpContentPackage } from "@/components/ValuePropThreeUp/ValuePropThreeUpContentPackage";
import { mockValuePropThreeUpContentPackage } from "@/components/ValuePropThreeUp/ValuePropThreeUpContentPackage.mocks";

const meta = {
  title: "Blocks/Value Prop 3-Up",
  component: ValuePropThreeUpContentPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "CMS-driven value proposition block with three icon/image items and supporting copy.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    topSpacing: { control: "boolean" },
    items: { control: false },
  },
  args: mockValuePropThreeUpContentPackage,
} satisfies Meta<typeof ValuePropThreeUpContentPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutTopSpacing: Story = {
  args: {
    ...mockValuePropThreeUpContentPackage,
    topSpacing: false,
  },
};
