import { cva } from "class-variance-authority";

import { cn } from "@/lib/cn";

const inputFocusRingBaseClassName = cn(
  "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-[4.5px] has-[input:focus-visible]:outline-dashed",
);

/* eslint-disable better-tailwindcss/enforce-canonical-classes -- border width uses design-token var, same pattern as Button */
const inputControlIconActive = cn(
  "has-[input:focus-visible]:[&_[data-slot=append-icon]]:text-text-input-icon-selected-alt",
  "has-[input[data-has-value]]:[&_[data-slot=append-icon]]:text-text-input-icon-selected-alt",
  "has-[input:focus-visible]:[&_[data-slot=clear-button]]:text-text-input-icon-selected-alt",
  "has-[input[data-has-value]]:[&_[data-slot=clear-button]]:text-text-input-icon-selected-alt",
);

const inputControlBase = cn(
  "group/control flex h-10 w-full cursor-text items-center gap-3 rounded-sm border-[length:var(--border-width-thin)] border-solid bg-bg-input-default p-4 motion-safe:transition-[color,background-color,border-color] motion-safe:duration-150",
  "has-[:disabled]:pointer-events-none has-[:disabled]:cursor-not-allowed has-[:disabled]:border-border-input-disabled has-[:disabled]:bg-bg-input-disabled",
  "has-[:disabled]:hover:border-border-input-disabled has-[:disabled]:hover:bg-bg-input-disabled",
  "has-[:disabled]:[&_[data-slot=clear-button]]:hidden",
  "has-[input[data-has-value]]:[&_[data-slot=clear-button]]:flex",
  inputControlIconActive,
);
/* eslint-enable better-tailwindcss/enforce-canonical-classes */

export const inputVariants = cn("flex w-full flex-col items-start gap-2");

export const inputLabelVariants = cva("label-md-regular", {
  variants: {
    status: {
      default: "",
      error: "text-text-base-destructive",
      success: "text-text-base-success",
    },
    disabled: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    {
      disabled: true,
      class: "cursor-not-allowed text-text-input-base-default",
    },
  ],
  defaultVariants: {
    status: "default",
    disabled: false,
  },
});

export const inputControlVariants = cva(inputControlBase, {
  variants: {
    status: {
      default: cn(
        "border-border-input-default",
        "hover:border-border-input-hover hover:bg-bg-input-hover",
        "has-[input:focus-visible]:border-border-input-focused has-[input:focus-visible]:bg-bg-input-default",
      ),
      error: cn(
        "border-border-input-error",
        "hover:border-border-input-error",
        "has-[input:focus]:hover:border-border-input-error",
      ),
      success: cn(
        "border-border-input-success",
        "hover:border-border-input-success",
        "has-[input:focus]:hover:border-border-input-success",
      ),
    },
    hideFocusRing: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    {
      status: "default",
      hideFocusRing: false,
      class: cn(
        inputFocusRingBaseClassName,
        "has-[input:focus-visible]:outline-border-input-focused",
      ),
    },
    {
      status: "error",
      hideFocusRing: false,
      class: cn(
        inputFocusRingBaseClassName,
        "has-[input:focus-visible]:outline-border-input-error",
      ),
    },
    {
      status: "success",
      hideFocusRing: false,
      class: cn(
        inputFocusRingBaseClassName,
        "has-[input:focus-visible]:outline-border-input-success",
      ),
    },
  ],
  defaultVariants: {
    status: "default",
    hideFocusRing: false,
  },
});

export const inputControlInputVariants = cva(
  // The webkit pseudo-elements suppress the native search-field clear button
  // and magnifier, which would double up with the component's own icons.
  "min-w-0 flex-1 border-0 bg-transparent p-0 body-sm-regular shadow-none outline-none file:border-0 file:bg-transparent disabled:cursor-not-allowed disabled:text-text-input-base-disabled [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
  {
    variants: {
      status: {
        default: cn(
          "text-text-input-base-selected placeholder:text-text-input-base-default",
          "hover:placeholder:text-text-input-base-hover",
          "focus-visible:text-text-input-base-focused",
        ),
        error: "text-text-input-base-selected",
        success: "text-text-input-base-selected",
      },
    },
    defaultVariants: {
      status: "default",
    },
  },
);

export const inputDescriptionVariants = cva("label-md-regular", {
  variants: {
    status: {
      default: "text-text-base-secondary",
      error: "text-text-base-destructive",
      success: "text-text-base-success",
    },
    disabled: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    {
      disabled: true,
      class: "cursor-not-allowed text-text-input-base-default",
    },
  ],
  defaultVariants: {
    status: "default",
    disabled: false,
  },
});

export const inputDescriptionGroupVariants = cn("flex items-center gap-1");

export const inputAppendIconVariants = cva(
  "pointer-events-none shrink-0 text-text-input-icon-default group-hover/control:text-text-input-icon-hover group-has-disabled/control:text-text-input-icon-disabled",
  {
    variants: {
      status: {
        default: "",
        error: "text-text-input-icon-selected-alt",
        success: "text-text-input-icon-selected-alt",
      },
    },
    defaultVariants: {
      status: "default",
    },
  },
);

export const inputClearButtonVariants = cn(
  "hidden shrink-0 cursor-pointer rounded-none border-0 bg-transparent p-0 text-text-input-icon-selected-alt outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-input-focused focus-visible:outline-dashed disabled:pointer-events-none",
);
