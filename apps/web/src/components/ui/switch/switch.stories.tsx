import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Switch, SwitchField } from "./switch";

const meta = {
  title: "Base Components/Switch",
  component: SwitchField,
  parameters: {
    docs: {
      description: {
        component:
          "Toggle switch with label and optional description for binary settings. Use ControlOnly or aria-label when the visible label is hidden. Use the stories in the sidebar to preview each variant.",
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
    ref: { table: { disable: true } },
    fieldClassName: { table: { disable: true } },
    labelClassName: { table: { disable: true } },
    descriptionClassName: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  args: {
    label: "Airplane mode",
    description: "Paragraph",
    showLabel: true,
    showDescription: false,
    disabled: false,
    readOnly: false,
  },
} satisfies Meta<typeof SwitchField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Checked: Story = {
  args: {
    defaultChecked: true,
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
    defaultChecked: true,
  },
};

export const WithDescription: Story = {
  args: {
    showDescription: true,
  },
};

export const ControlOnly: Story = {
  render: (args) => <Switch {...args} aria-label="Airplane mode" />,
  args: {
    "aria-label": "Airplane mode",
  },
};

export const LabelHidden: Story = {
  render: (args) => (
    <SwitchField
      {...args}
      aria-label="Airplane mode"
      showLabel={false}
      showDescription={false}
    />
  ),
  args: {
    "aria-label": "Airplane mode",
  },
};

export const AllStates: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-8">
      <SwitchField label="Unchecked" showDescription={false} />
      <SwitchField defaultChecked label="Checked" showDescription={false} />
      <SwitchField disabled label="Disabled" showDescription={false} />
      <SwitchField
        defaultChecked
        disabled
        label="Disabled"
        showDescription={false}
      />
    </div>
  ),
  parameters: {
    controls: { disable: true },
  },
};
