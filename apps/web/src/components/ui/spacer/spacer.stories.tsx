import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { cn } from "@/lib/cn";

import { Spacer } from "./spacer";
import { spacerSizeVariants } from "./spacer-variants";
import type { SpacerSize } from "./spacer-variants";

const storybookFrameClassName = cn(
  "w-full border border-dashed border-border-base-secondary py-8",
);

const spacerSizeOptions = Object.keys(spacerSizeVariants) as SpacerSize[];

const meta = {
  title: "Custom Components/Spacer",
  component: Spacer,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Decorative vertical rhythm only. The spacer is `aria-hidden` and must not wrap meaningful content. Prefer parent `gap` or margin when spacing carries semantic meaning. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: [...spacerSizeOptions] },
    className: { control: "text" },
    ref: { table: { disable: true } },
  },
  args: {
    size: "xl",
  },
  decorators: [
    (Story) => (
      <div className={storybookFrameClassName}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Spacer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ExtraLarge: Story = {
  args: {
    size: "xl",
  },
};

export const Large: Story = {
  args: {
    size: "lg",
  },
};

export const Medium: Story = {
  args: {
    size: "md",
  },
};

export const Small: Story = {
  args: {
    size: "sm",
  },
};
