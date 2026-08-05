import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { GridSpacerRow } from "./grid-spacer-row";
import { spacerSizeVariants } from "./spacer-variants";
import type { SpacerSize } from "./spacer-variants";

const spacerSizeOptions = Object.keys(spacerSizeVariants) as SpacerSize[];

const meta = {
  title: "Custom Components/GridSpacerRow",
  component: GridSpacerRow,
  parameters: {
    docs: {
      description: {
        component:
          "A decorative spacer occupying its own row of a `grid-standard` container, so vertical padding between full-bleed packages stays inside the page grid rather than escaping it.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: [...spacerSizeOptions] },
    desktopSize: { control: "select", options: [...spacerSizeOptions] },
  },
  args: {
    size: "lg",
    desktopSize: "xl",
  },
  decorators: [
    (Story) => (
      <div className="grid-standard border-border-base-secondary border border-dashed">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof GridSpacerRow>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SmallOnMobile: Story = {
  args: {
    size: "sm",
  },
};
