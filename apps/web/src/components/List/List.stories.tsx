import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { List } from "@/components/List/List";

const items = [
  "List item copy lorem ipsum",
  "List item copy lorem ipsum",
  "List item copy lorem ipsum",
  "List item copy lorem ipsum",
];

const meta = {
  title: "Base Components/List",
  component: List,
  parameters: {
    docs: {
      description: {
        component:
          "Renders a checklist, bulleted, or numbered list of items in an inline or large size, matching the Figma List component.",
      },
    },
  },
  argTypes: {
    items: { control: false },
    variant: {
      control: "select",
      options: ["check", "unordered", "ordered"],
    },
    size: {
      control: "select",
      options: ["inline", "lg"],
    },
    className: { table: { disable: true } },
  },
  args: {
    items,
    variant: "check",
    size: "lg",
  },
} satisfies Meta<typeof List>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Check: Story = {};

export const CheckInline: Story = {
  args: {
    size: "inline",
  },
};

export const Unordered: Story = {
  args: {
    variant: "unordered",
  },
};

export const UnorderedInline: Story = {
  args: {
    variant: "unordered",
    size: "inline",
  },
};

export const Ordered: Story = {
  args: {
    variant: "ordered",
  },
};

export const OrderedInline: Story = {
  args: {
    variant: "ordered",
    size: "inline",
  },
};
