import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Input } from "@/components/ui/input/input";
import type { InputStatus } from "@/components/ui/input/input";

const inputStatusOptions = [
  "default",
  "error",
  "success",
] as const satisfies readonly InputStatus[];

const fieldArgs = {
  variant: "default" as const,
  label: "Label text here",
  placeholder: "label text here",
  description: "Helper text goes here",
  showAppendIcon: true,
  showClearButton: true,
};

const meta = {
  title: "Base Components/Input",
  component: Input,
  argTypes: {
    status: {
      control: "select",
      options: [...inputStatusOptions],
    },
    label: { control: "text" },
    description: { control: "text" },
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    showAppendIcon: { control: "boolean" },
    showClearButton: { control: "boolean" },
    ref: { table: { disable: true } },
    appendIcon: { table: { disable: true } },
    onClear: { table: { disable: true } },
  },
  args: {
    ...fieldArgs,
    status: "default",
    disabled: false,
  },
  parameters: {
    docs: {
      description: {
        component:
          "Always pass `label` for an accessible name (required). On error, helper copy is exposed via `aria-errormessage` only so screen readers do not hear it twice. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-100">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Input>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Empty field — default state from Figma. */
export const Default: Story = {};

/** Hover is applied via CSS when the pointer is over the control. */
export const Hover: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Hover styles apply via CSS when you move the pointer over the control.",
      },
    },
  },
};

/** Focused state with value and clear control — press Tab to see the Figma focus ring. */
export const Focused: Story = {
  args: {
    defaultValue: "lorem ipsum",
  },
  parameters: {
    docs: {
      description: {
        story:
          "Focus border and dashed ring appear on keyboard focus (Tab) only. Click to type without showing the ring.",
      },
    },
  },
};

/** Completed state with a filled value. */
export const Completed: Story = {
  args: {
    defaultValue: "jane.doe@email.com",
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};

export const WithError: Story = {
  args: {
    status: "error",
    defaultValue: "jane.doe@email.com",
  },
};

export const Success: Story = {
  args: {
    status: "success",
    defaultValue: "jane.doe@email.com",
  },
};

/** All seven default-variant states from Figma (hover and focus are interactive in the canvas). */
export const AllStates: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          "Default variant: default, hover (interactive), focused (Tab only), completed, disabled, error, and success.",
      },
    },
  },
  render: () => (
    <div className="flex w-full max-w-100 flex-col gap-8">
      <Input {...fieldArgs} />
      <Input {...fieldArgs} defaultValue="lorem ipsum" />
      <Input {...fieldArgs} defaultValue="jane.doe@email.com" />
      <Input {...fieldArgs} disabled />
      <Input {...fieldArgs} status="error" defaultValue="jane.doe@email.com" />
      <Input
        {...fieldArgs}
        status="success"
        defaultValue="jane.doe@email.com"
      />
    </div>
  ),
};
