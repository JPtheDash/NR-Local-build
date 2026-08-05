import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Checkbox, CheckboxField } from "./checkbox";

const meta = {
  title: "Base Components/Checkbox",
  component: CheckboxField,
  parameters: {
    docs: {
      description: {
        component:
          "Checkbox field with label and optional description, including default, circular, and circular-add variants. Use ControlOnly with aria-label when no visible label is shown. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    description: { control: "text" },
    showLabel: { control: "boolean" },
    showDescription: { control: "boolean" },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    checked: { control: "boolean" },
    variant: {
      control: "select",
      options: ["default", "circular", "circular-add"],
    },
    ref: { table: { disable: true } },
    fieldClassName: { table: { disable: true } },
    labelClassName: { table: { disable: true } },
    descriptionClassName: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: {
    label: "Checkbox Label",
    description: "Paragraph",
    showLabel: true,
    showDescription: true,
    disabled: false,
    readOnly: false,
    checked: false,
    variant: "default",
  },
} satisfies Meta<typeof CheckboxField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Checked: Story = {
  args: {
    defaultChecked: true,
  },
};

export const Indeterminate: Story = {
  args: {
    checked: "indeterminate",
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};

export const DisabledChecked: Story = {
  args: {
    disabled: true,
    checked: true,
  },
};

export const DisabledIndeterminate: Story = {
  args: {
    disabled: true,
    checked: "indeterminate",
  },
};

export const ReadOnly: Story = {
  args: {
    readOnly: true,
    checked: true,
  },
};

export const ControlOnly: Story = {
  render: (args) => <Checkbox {...args} aria-label="Accept terms" />,
  args: {
    "aria-label": "Accept terms",
  },
};

export const AllStates: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-8">
      <CheckboxField defaultChecked={false} label="Unchecked" />
      <CheckboxField checked="indeterminate" label="Indeterminate" />
      <CheckboxField defaultChecked label="Checked" />
      <CheckboxField defaultChecked={false} label="Hover" />
      <CheckboxField checked="indeterminate" label="Hover" />
      <CheckboxField defaultChecked label="Hover" />
      <CheckboxField disabled label="Disabled" />
      <CheckboxField checked="indeterminate" disabled label="Disabled" />
      <CheckboxField checked disabled label="Disabled" />
      <CheckboxField checked={false} readOnly label="Read only" />
      <CheckboxField checked="indeterminate" readOnly label="Read only" />
      <CheckboxField checked readOnly label="Read only" />
    </div>
  ),
  parameters: {
    controls: { disable: true },
  },
};

export const Circular: Story = {
  args: {
    variant: "circular",
    defaultChecked: true,
  },
};

export const CircularAdd: Story = {
  args: {
    variant: "circular-add",
  },
};

export const CircularAllStates: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-8">
      <CheckboxField
        variant="circular"
        defaultChecked={false}
        label="Unchecked"
      />
      <CheckboxField variant="circular" defaultChecked label="Checked" />
      <CheckboxField variant="circular" defaultChecked={false} label="Hover" />
      <CheckboxField variant="circular" defaultChecked label="Hover" />
      <CheckboxField variant="circular" disabled label="Disabled" />
      <CheckboxField variant="circular" checked disabled label="Disabled" />
      <CheckboxField
        variant="circular"
        checked={false}
        readOnly
        label="Read only"
      />
      <CheckboxField variant="circular" checked readOnly label="Read only" />
      <CheckboxField variant="circular-add" label="Add unchecked" />
      <CheckboxField variant="circular-add" checked label="Add checked" />
    </div>
  ),
  parameters: {
    controls: { disable: true },
  },
};
