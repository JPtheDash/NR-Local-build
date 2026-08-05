import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Eyebrow } from "@/components/Eyebrow/Eyebrow";

const meta = {
  title: "Base Components/Eyebrow",
  component: Eyebrow,
  parameters: {
    docs: {
      description: {
        component:
          "Small label used to introduce a section or card. Color resolves from the eyebrow color tokens, which are theme-aware via the parent container rather than the component itself. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    variant: { control: "select", options: ["regular", "darker"] },
    children: { control: "text" },
  },
  args: {
    variant: "regular",
    children: "Eyebrow",
  },
} satisfies Meta<typeof Eyebrow>;

export default meta;

type Story = StoryObj<typeof meta>;

export const RegularDefault: Story = {
  args: { variant: "regular" },
};

export const DarkerDefault: Story = {
  args: { variant: "darker" },
};

export const OnLightContainer: Story = {
  args: { variant: "regular" },
  render: (args) => (
    <div className="bg-bg-base-secondary p-8">
      <Eyebrow {...args} />
    </div>
  ),
};

export const OnDarkContainer: Story = {
  args: { variant: "regular" },
  render: (args) => (
    <div className="themedark bg-bg-base-primary p-8">
      <Eyebrow {...args} />
    </div>
  ),
};
