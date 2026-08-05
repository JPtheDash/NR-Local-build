import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import { cn } from "@/lib/cn";

const meta = {
  title: "Custom Components/Section Header",
  component: SectionHeader,
  parameters: {
    docs: {
      description: {
        component:
          "Section heading with optional secondary text in sm, md, and lg sizes. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
    label: { control: "text" },
    secondaryText: { control: "text" },
    headingId: { control: "text" },
    headingAs: { control: "select", options: ["h2", "h3", "h4"] },
    className: { control: "text" },
  },
  args: {
    headingId: "section-header-label",
    headingAs: "h2",
    label: "Label",
    size: "sm",
  },
} satisfies Meta<typeof SectionHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <SectionHeader {...args} />,
};

export const WithSecondaryText: Story = {
  args: {
    secondaryText: "Decisions shaping America this week",
  },
  render: (args) => <SectionHeader {...args} />,
};

export const Medium: Story = {
  args: {
    label: "the latest",
    size: "md",
  },
  render: (args) => <SectionHeader {...args} />,
};

export const Large: Story = {
  args: {
    size: "lg",
  },
  render: (args) => <SectionHeader {...args} />,
};

export const SizeMatrix: Story = {
  render: () => (
    <div className="flex gap-5">
      <div
        className={cn(
          "flex w-25 flex-col items-end gap-9 pt-20 text-right",
          "label-md-medium text-text-base-tertiary",
        )}
      >
        <span>Small</span>
        <span>Medium</span>
        <span>Large</span>
      </div>
      <div className="flex flex-col gap-9 border border-dashed border-(--figma-utility-figma-label,#9747ff) px-10 pt-0">
        <div className="px-10">
          <span className="label-md-medium text-text-base-tertiary">
            Default
          </span>
        </div>
        <SectionHeader label="Label" size="sm" />
        <SectionHeader label="Label" size="md" />
        <SectionHeader label="Label" size="lg" />
      </div>
    </div>
  ),
};

export const SizeMatrixWithSecondaryText: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <SectionHeader
        label="Label"
        secondaryText="Decisions shaping America this week"
        size="sm"
      />
      <SectionHeader
        label="Label"
        secondaryText="Decisions shaping America this week"
        size="md"
      />
      <SectionHeader
        label="Label"
        secondaryText="Decisions shaping America this week"
        size="lg"
      />
    </div>
  ),
};
