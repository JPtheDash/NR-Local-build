import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import type {
  SeparatorColor,
  SeparatorOrientation,
  SeparatorProps,
} from "@/components/ui/separator/separator";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

const separatorStoryWrapperClassName = (orientation: SeparatorOrientation) =>
  orientation === "vertical" ? "flex h-24 items-stretch" : "w-40";

const renderSeparatorStory = ({
  orientation,
  ...separatorProps
}: SeparatorProps) => {
  const resolvedOrientation = orientation ?? "horizontal";

  return (
    <div className={separatorStoryWrapperClassName(resolvedOrientation)}>
      <Separator {...separatorProps} orientation={resolvedOrientation} />
    </div>
  );
};

const separatorColorOptions = [
  "light",
  "dark",
] as const satisfies readonly SeparatorColor[];

const separatorOrientationOptions = [
  "horizontal",
  "vertical",
] as const satisfies readonly SeparatorOrientation[];

const meta = {
  title: "Base Components/Separator",
  component: Separator,
  parameters: {
    docs: {
      description: {
        component:
          "Horizontal or vertical divider in light or dark tones for layout separation. Set decorative={false} and provide an accessible name when the separator conveys meaningful structure. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    orientation: {
      control: "select",
      options: [...separatorOrientationOptions],
    },
    color: {
      control: "select",
      options: [...separatorColorOptions],
    },
    decorative: { control: "boolean" },
    ref: { table: { disable: true } },
  },
  args: {
    orientation: "horizontal",
    color: "light",
    decorative: true,
  },
  render: renderSeparatorStory,
} satisfies Meta<typeof Separator>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HorizontalLight: Story = {
  args: {
    orientation: "horizontal",
    color: "light",
  },
};

export const HorizontalDark: Story = {
  args: {
    orientation: "horizontal",
    color: "dark",
  },
};

export const VerticalLight: Story = {
  args: {
    orientation: "vertical",
    color: "light",
  },
};

export const VerticalDark: Story = {
  args: {
    orientation: "vertical",
    color: "dark",
  },
};

/** Toolbar-style vertical divider in a flex row with items-stretch */
export const ToolbarVertical: Story = {
  render: () => (
    <div className="flex h-10 items-stretch gap-4">
      <span className="label-sm-regular">Section A</span>
      <Separator color="dark" orientation="vertical" />
      <span className="label-sm-regular">Section B</span>
    </div>
  ),
};

export const VariantMatrix: Story = {
  render: () => (
    <div className="flex gap-10">
      <div
        className={cn(
          "flex w-24 flex-col items-end gap-10 pt-20 text-right",
          "label-md-medium text-text-base-tertiary",
        )}
      >
        <span>Horizontal</span>
        <span>Vertical</span>
      </div>
      <div className="flex flex-col gap-10">
        <div
          className={cn(
            "flex gap-48 px-10",
            "label-md-medium text-text-base-tertiary",
          )}
        >
          <span>Light</span>
          <span>Dark</span>
        </div>
        <div className="flex gap-48 px-10">
          <div className="w-40">
            <Separator color="light" orientation="horizontal" />
          </div>
          <div className="w-40">
            <Separator color="dark" orientation="horizontal" />
          </div>
        </div>
        <div className="flex h-24 items-stretch gap-48 px-10">
          <Separator color="light" orientation="vertical" />
          <Separator color="dark" orientation="vertical" />
        </div>
      </div>
    </div>
  ),
};
