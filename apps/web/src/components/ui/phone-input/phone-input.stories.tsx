import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { PhoneInput } from "@/components/ui/phone-input/phone-input";
import type { InputStatus } from "@/components/ui/input/input";

const statusOptions = [
  "default",
  "error",
  "success",
] as const satisfies readonly InputStatus[];

const meta = {
  title: "Base Components/Phone Input",
  component: PhoneInput,
  argTypes: {
    status: { control: "select", options: [...statusOptions] },
    label: { control: "text" },
    description: { control: "text" },
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    defaultCountryMenuOpen: { control: "boolean" },
    onChange: { table: { disable: true } },
    onClear: { table: { disable: true } },
    onCountryCodeChange: { table: { disable: true } },
    countries: { table: { disable: true } },
  },
  args: {
    label: "Your cell phone",
    status: "default",
    placeholder: "(123) 123-1234",
    disabled: false,
  },
  parameters: {
    docs: {
      description: {
        component:
          "Phone number field composed from the CTDS `Select` (country code) and `Input` (number). Presentational: success and error states are driven by the `status` prop. Reuses the `ScrollArea` for the country dropdown.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="min-h-105 w-full max-w-100">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PhoneInput>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Empty field — default state from Figma. */
export const Default: Story = {};

/** Country-code selection: the dropdown is open with the grouped list and scroll area. */
export const CountryCode: Story = {
  args: {
    defaultCountryMenuOpen: true,
  },
  // Known false positives for an open Radix Select (combobox) rendered beneath
  // its live trigger, scoped to this auto-open story only:
  // - `aria-hidden-focus`: Radix aria-hides the page root (which holds the live
  //   trigger) and injects focus-guard sentinels — Radix-managed focus
  //   artifacts, not real barriers.
  // - `scrollable-region-focusable`: the scroll viewport isn't a tab stop by
  //   design; the list is keyboard-operable via the combobox (arrow keys
  //   auto-scroll). Making it focusable would break the listbox→option structure.
  parameters: {
    a11y: {
      config: {
        rules: [
          { id: "aria-hidden-focus", enabled: false },
          { id: "scrollable-region-focusable", enabled: false },
        ],
      },
    },
  },
};

/** Completed state with a filled value and clear control. */
export const Completed: Story = {
  args: {
    defaultValue: "(123) 123-1234",
  },
};

export const Success: Story = {
  args: {
    status: "success",
    defaultValue: "(123) 123-1234",
    description: "Helper text goes here",
  },
};

export const WithError: Story = {
  args: {
    status: "error",
    defaultValue: "(123) 123-1234",
    description: "Helper text goes here",
  },
};

/** All five states from Figma. */
export const AllStates: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: "Default, completed, success, and error states side by side.",
      },
    },
  },
  render: () => (
    <div className="flex w-full max-w-100 flex-col gap-8">
      <PhoneInput label="Your cell phone" />
      <PhoneInput label="Your cell phone" defaultValue="(123) 123-1234" />
      <PhoneInput
        defaultValue="(123) 123-1234"
        description="Helper text goes here"
        label="Your cell phone"
        status="success"
      />
      <PhoneInput
        defaultValue="(123) 123-1234"
        description="Helper text goes here"
        label="Your cell phone"
        status="error"
      />
    </div>
  ),
};
