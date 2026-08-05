import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import type { LabelSize } from "@/components/Label/Label";
import { Label } from "@/components/Label/Label";

const labelSizeOptions = [
  "sm",
  "md",
  "lg",
] as const satisfies readonly LabelSize[];

const labelInputId = "label-story-input";

const meta = {
  title: "Base Components/Label",
  component: Label,
  parameters: {
    docs: {
      description: {
        component:
          "Form label associated to a control via htmlFor, available in sm, md, and lg sizes. Always pair with a visible or programmatically named input. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    size: {
      control: "select",
      options: [...labelSizeOptions],
    },
    children: { control: "text" },
    htmlFor: { control: false },
  },
  args: {
    children: "Accept terms and conditions",
    htmlFor: labelInputId,
    size: "sm",
  },
  decorators: [
    (Story) => (
      <>
        <Story />
        <input id={labelInputId} type="text" className="hidden" />
      </>
    ),
  ],
} satisfies Meta<typeof Label>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Figma: label/sm/regular — 12 px */
export const Small: Story = {
  args: { size: "sm" },
};

/** Figma: label/md/regular — 14 px */
export const Medium: Story = {
  args: { size: "md" },
};

/** Figma: label/lg/regular — 16 px */
export const Large: Story = {
  args: { size: "lg" },
};
