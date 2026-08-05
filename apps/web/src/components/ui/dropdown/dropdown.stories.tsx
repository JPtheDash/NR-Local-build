import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Dropdown } from "./dropdown";

const meta = {
  title: "Base Components/Dropdown",
  component: Dropdown,
  parameters: {
    docs: {
      description: {
        component:
          "Single-select dropdown for sort and filter controls. The label names the control for assistive technology; render a visible label separately when the design calls for one.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    value: { control: "text" },
    id: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: {
    label: "Sort by",
    value: "newest",
    options: [
      { value: "newest", label: "Newest first" },
      { value: "oldest", label: "Oldest first" },
    ],
    onValueChange: () => {},
  },
} satisfies Meta<typeof Dropdown>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ManyOptions: Story = {
  args: {
    label: "Topic",
    value: "politics",
    options: [
      { value: "politics", label: "Politics" },
      { value: "culture", label: "Culture" },
      { value: "economy", label: "Economy" },
      { value: "world", label: "World" },
      { value: "law", label: "Law" },
    ],
  },
};
