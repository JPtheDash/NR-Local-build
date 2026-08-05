import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Fragment } from "react";
import type React from "react";

import { Button } from "@/components/Button/Button";
import { DiamondIcon } from "@/components/icons/diamond";
import type {
  ButtonSize,
  ButtonVariant,
} from "@/components/Button/button-variants";
import { cn } from "@/lib/cn";

const buttonVariantOptions = [
  "primary",
  "promotional",
  "secondary",
  "tertiary",
  "icon-primary",
  "icon-promotional",
  "icon-secondary",
] as const satisfies readonly ButtonVariant[];

const buttonSizeOptions = [
  "sm",
  "md",
  "lg",
] as const satisfies readonly ButtonSize[];

type LabelledVariant = Readonly<{ value: ButtonVariant; label: string }>;
type LabelledSize = Readonly<{ value: ButtonSize; label: string }>;

/* Figma matrix axes: text hierarchies and icon-only hierarchies are documented separately. */
const textVariants = [
  { value: "primary", label: "Primary" },
  { value: "promotional", label: "Promotional" },
  { value: "secondary", label: "Secondary" },
  { value: "tertiary", label: "Tertiary" },
] as const satisfies readonly LabelledVariant[];

const iconVariants = [
  { value: "icon-primary", label: "Primary" },
  { value: "icon-promotional", label: "Promotional" },
  { value: "icon-secondary", label: "Secondary" },
] as const satisfies readonly LabelledVariant[];

const sizes = [
  { value: "sm", label: "Small" },
  { value: "md", label: "Medium" },
  { value: "lg", label: "Large" },
] as const satisfies readonly LabelledSize[];

/*
 * The Figma documents Default / Hover / Focus / Active / Disabled. Hover, focus, and active are
 * interactive pseudo-states. Hover and active are exercised live in the Storybook canvas. Focus
 * is shown in the individual *Focused stories (e.g. PrimaryFocused) where a single autoFocused
 * button correctly receives the keyboard focus ring. A pseudo-states addon would be needed to
 * render focus across all cells in the matrix simultaneously.
 */
const renderableStates = [
  { key: "default", label: "Default", disabled: false },
  { key: "disabled", label: "Disabled", disabled: true },
] as const;

const sectionHeadingClass = "heading-xs-medium";
const groupHeadingClass = "label-sm-all-caps-medium";
const columnLabelClass = "label-sm-all-caps-regular text-text-base-secondary";
const rowLabelClass = "body-xs-regular-italic text-text-base-tertiary";

/** One variant row: sizes across columns, renderable states down rows. */
const ButtonMatrix = ({
  variants,
  mode,
}: {
  variants: readonly LabelledVariant[];
  mode: "text" | "icon";
}) => (
  <div className="flex flex-col gap-6">
    {variants.map((variant) => (
      <div key={variant.value} className="flex flex-col gap-3">
        <span className={groupHeadingClass}>{variant.label}</span>
        <div className="grid w-fit grid-cols-[6rem_repeat(3,auto)] items-start justify-items-start gap-x-8 gap-y-5">
          {/* Size header row */}
          <span />
          {sizes.map((size) => (
            <span key={size.value} className={columnLabelClass}>
              {size.label}
            </span>
          ))}

          {/* State rows */}
          {renderableStates.map((state) => (
            <Fragment key={state.key}>
              <span className={rowLabelClass}>{state.label}</span>
              {sizes.map((size) => {
                const key = `${variant.value}-${size.value}`;
                return mode === "text" ? (
                  <Button
                    key={key}
                    variant={variant.value}
                    size={size.value}
                    disabled={state.disabled}
                    leftIcon={<DiamondIcon />}
                    rightIcon={<DiamondIcon />}
                  >
                    Button
                  </Button>
                ) : (
                  <Button
                    key={key}
                    variant={variant.value}
                    size={size.value}
                    disabled={state.disabled}
                    icon={<DiamondIcon />}
                    srText={`${variant.label} ${size.label} icon button`}
                  />
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>
    ))}
  </div>
);

const focusRingOverride =
  "outline-2 outline-dashed outline-offset-[4.5px] outline-(--colors-border-focus-outer)";

type FocusedButtonProps = Readonly<{
  variant: ButtonVariant;
  size: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  icon?: React.ReactNode;
  srText?: string;
  children?: React.ReactNode;
}>;

/** Renders a Button with the keyboard focus ring forced on via className — for static focus state documentation. */
const FocusedButton = ({
  variant,
  size,
  children,
  ...rest
}: FocusedButtonProps) => (
  <Button
    variant={variant}
    size={size}
    className={cn(focusRingOverride, variant === "tertiary" && "rounded-sm")}
    {...rest}
  >
    {children}
  </Button>
);

/** Same matrix as ButtonMatrix but every cell shows the forced focus ring. */
const FocusedButtonMatrix = ({
  variants,
  mode,
}: {
  variants: readonly LabelledVariant[];
  mode: "text" | "icon";
}) => (
  <div className="flex flex-col gap-6">
    {variants.map((variant) => (
      <div key={variant.value} className="flex flex-col gap-3">
        <span className={groupHeadingClass}>{variant.label}</span>
        <div className="grid w-fit grid-cols-[6rem_repeat(3,auto)] items-start justify-items-start gap-x-8 gap-y-5">
          <span />
          {sizes.map((size) => (
            <span key={size.value} className={columnLabelClass}>
              {size.label}
            </span>
          ))}
          <span className={rowLabelClass}>Focus</span>
          {sizes.map((size) => {
            const key = `focused-${variant.value}-${size.value}`;
            return mode === "text" ? (
              <FocusedButton
                key={key}
                variant={variant.value}
                size={size.value}
                leftIcon={<DiamondIcon />}
                rightIcon={<DiamondIcon />}
              >
                Button
              </FocusedButton>
            ) : (
              <FocusedButton
                key={key}
                variant={variant.value}
                size={size.value}
                icon={<DiamondIcon />}
                srText={`${variant.label} ${size.label} icon button`}
              />
            );
          })}
        </div>
      </div>
    ))}
  </div>
);

/** Full button showcase mirroring the National Review design-system Figma page. */
const ButtonShowcase = () => (
  <div className="flex flex-col gap-12 p-8">
    <section className="flex flex-col gap-6">
      <h2 className={sectionHeadingClass}>Text buttons</h2>
      <ButtonMatrix variants={textVariants} mode="text" />
    </section>
    <section className="flex flex-col gap-6">
      <h2 className={sectionHeadingClass}>Icon-only buttons</h2>
      <ButtonMatrix variants={iconVariants} mode="icon" />
    </section>
  </div>
);

const meta = {
  title: "Base Components/Button",
  component: Button,
  parameters: {
    docs: {
      description: {
        component:
          "Text and icon-only buttons in primary, secondary, and tertiary hierarchies across sm, md, and lg sizes. Icon-only buttons require srText for an accessible name. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: [...buttonVariantOptions],
    },
    size: { control: "select", options: [...buttonSizeOptions] },
    fullWidth: { control: "boolean" },
    disabled: { control: "boolean" },
    children: { control: "text" },
    ref: { table: { disable: true } },
    leftIcon: { table: { disable: true } },
    rightIcon: { table: { disable: true } },
    icon: { table: { disable: true } },
    srText: { control: "text" },
  },
  args: {
    children: "Button",
    variant: "primary",
    size: "md",
    fullWidth: false,
    disabled: false,
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    variant: "primary",
    children: "Button",
  },
};

export const Promotional: Story = {
  args: {
    variant: "promotional",
    children: "Button",
  },
};

export const Secondary: Story = {
  args: {
    variant: "secondary",
    children: "Button",
  },
};

export const Tertiary: Story = {
  args: {
    variant: "tertiary",
    children: "Button",
  },
};

export const WithIcons: Story = {
  args: {
    variant: "primary",
    children: "Subscribe",
    leftIcon: <DiamondIcon />,
    rightIcon: <DiamondIcon />,
  },
};

export const IconPrimary: Story = {
  args: {
    variant: "icon-primary",
    size: "md",
    icon: <DiamondIcon />,
    srText: "Open menu",
    children: null,
  },
};

export const IconPromotional: Story = {
  args: {
    variant: "icon-promotional",
    size: "md",
    icon: <DiamondIcon />,
    srText: "Open menu",
    children: null,
  },
};

export const IconSecondary: Story = {
  args: {
    variant: "icon-secondary",
    size: "md",
    icon: <DiamondIcon />,
    srText: "Search",
    children: null,
  },
};

export const FullWidth: Story = {
  args: {
    variant: "primary",
    fullWidth: true,
    children: "Full width",
  },
  parameters: {
    layout: "padded",
  },
};

/** Every hierarchy × size for both text and icon-only buttons, matching the Figma matrix. */
export const Overview: Story = {
  parameters: {
    controls: { disable: true },
  },
  render: () => <ButtonShowcase />,
};

/** All variants × sizes with the keyboard focus ring applied statically via className override. */
export const FocusedOverview: Story = {
  name: "Overview — Focused",
  parameters: {
    controls: { disable: true },
  },
  render: () => (
    <div className="flex flex-col gap-12 p-8">
      <section className="flex flex-col gap-6">
        <h2 className={sectionHeadingClass}>Text buttons</h2>
        <FocusedButtonMatrix variants={textVariants} mode="text" />
      </section>
      <section className="flex flex-col gap-6">
        <h2 className={sectionHeadingClass}>Icon-only buttons</h2>
        <FocusedButtonMatrix variants={iconVariants} mode="icon" />
      </section>
    </div>
  ),
};
