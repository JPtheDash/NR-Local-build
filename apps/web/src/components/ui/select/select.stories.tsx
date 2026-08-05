import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { SelectField } from "@/components/ui/select/select-field";
import {
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
} from "@/components/ui/select/select";
import type { InputStatus } from "@/components/ui/input/input";

const statusOptions = [
  "default",
  "error",
  "success",
] as const satisfies readonly InputStatus[];

const BasicOptions = () => (
  <SelectGroup>
    <SelectLabel>Label</SelectLabel>
    <SelectItem value="option-1">Option 1</SelectItem>
    <SelectItem value="option-2">Option 2</SelectItem>
    <SelectItem value="option-3">Option 3</SelectItem>
    <SelectItem value="option-4">Option 4</SelectItem>
    <SelectItem value="option-5">Option 5</SelectItem>
  </SelectGroup>
);

const TimezoneOptions = () => (
  <>
    <SelectGroup>
      <SelectLabel>North America</SelectLabel>
      <SelectItem value="na-1">Option 1</SelectItem>
      <SelectItem value="na-2">Option 2</SelectItem>
      <SelectItem value="na-3">Option 3</SelectItem>
      <SelectItem value="na-4">Option 4</SelectItem>
      <SelectItem value="na-5">Option 5</SelectItem>
      <SelectItem value="na-6">Option 6</SelectItem>
    </SelectGroup>
    <SelectSeparator />
    <SelectGroup>
      <SelectLabel>Europe and Africa</SelectLabel>
      <SelectItem value="ea-1">Option 1</SelectItem>
      <SelectItem value="ea-2">Option 2</SelectItem>
      <SelectItem value="ea-3">Option 3</SelectItem>
      <SelectItem value="ea-4">Option 4</SelectItem>
    </SelectGroup>
  </>
);

const meta = {
  title: "Base Components/Select",
  component: SelectField,
  argTypes: {
    status: { control: "select", options: [...statusOptions] },
    label: { control: "text" },
    description: { control: "text" },
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    defaultOpen: { control: "boolean" },
    children: { table: { disable: true } },
    onValueChange: { table: { disable: true } },
    onOpenChange: { table: { disable: true } },
  },
  args: {
    label: "Label text here",
    placeholder: "Select text here",
    description: "Helper text goes here",
    status: "default",
    disabled: false,
    children: <BasicOptions />,
  },
  parameters: {
    docs: {
      description: {
        component:
          "CTDS Select. `SelectField` composes `Label`, the Radix trigger with placeholder, the dropdown (grouped items + reused `ScrollArea`), and helper text. Compose the low-level `Select`, `SelectTrigger`, `SelectContent`, `SelectGroup`, `SelectLabel`, `SelectItem`, and `SelectSeparator` directly for custom layouts.",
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
} satisfies Meta<typeof SelectField>;

export default meta;

type Story = StoryObj<typeof meta>;

// Known false positives for an open Radix Select (combobox) rendered beneath
// its live trigger. Scoped to the auto-open stories only:
// - `aria-hidden-focus`: Radix aria-hides the page root (which still holds the
//   focusable trigger) and injects `data-radix-focus-guard` sentinels. These
//   are Radix-managed focus artifacts, not real keyboard barriers.
// - `scrollable-region-focusable`: the dropdown's scroll viewport isn't a tab
//   stop by design — the list is fully keyboard-operable via the combobox
//   (arrow keys auto-scroll). Making it focusable would inject a `div[tabindex]`
//   as a listbox child and break the listbox→option structure instead.
const openOverlayA11y = {
  a11y: {
    config: {
      rules: [
        { id: "aria-hidden-focus", enabled: false },
        { id: "scrollable-region-focusable", enabled: false },
      ],
    },
  },
} as const;

/**
 * Default field. Use the controls to exercise placeholder/selected, `status`
 * (default/error/success), and `disabled`.
 */
export const Default: Story = {};

/** Active — dropdown open with the grouped list. */
export const Open: Story = {
  args: { defaultOpen: true },
  parameters: openOverlayA11y,
};

/** Scrollable — multiple groups separated by a divider, using the ScrollArea. */
export const Scrollable: Story = {
  args: {
    label: "Select a timezone",
    defaultOpen: true,
    children: <TimezoneOptions />,
  },
  parameters: openOverlayA11y,
};
