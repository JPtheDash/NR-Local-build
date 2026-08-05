"use client";

import type { VariantProps } from "class-variance-authority";
import type {
  ComponentPropsWithRef,
  InputEvent,
  MouseEvent,
  ReactNode,
  Ref,
} from "react";

import { CheckCircledIcon } from "@/components/icons/check-circled";
import { CrossIcon } from "@/components/icons/cross";
import { ExclamationTriangleIcon } from "@/components/icons/exclamation-triangle";
import {
  descriptionLiveRole,
  resolveHasValueFromProps,
  resolveInputRef,
  syncInputHasValueAttribute,
} from "@/components/ui/input/input-field-state";
import type { InputStatus } from "@/components/ui/input/input-field-state";
import {
  inputAppendIconVariants,
  inputClearButtonVariants,
  inputControlInputVariants,
  inputControlVariants,
  inputDescriptionGroupVariants,
  inputDescriptionVariants,
} from "@/components/ui/input/input-variants";
import { cn } from "@/lib/cn";

type InputPrimitiveProps = ComponentPropsWithRef<"input">;

const InputPrimitiveControl = ({
  className,
  type,
  ref,
  ...props
}: InputPrimitiveProps) => (
  <input
    ref={ref}
    type={type}
    data-slot="input"
    className={cn(className)}
    {...props}
  />
);

InputPrimitiveControl.displayName = "InputPrimitiveControl";

type InputClearButtonProps = ComponentPropsWithRef<"button"> & {
  clearLabel?: string;
};

const keepInputFocused = (event: MouseEvent<HTMLButtonElement>) => {
  event.preventDefault();
};

const InputClearButton = ({
  ref,
  className,
  clearLabel = "Clear",
  type = "button",
  onMouseDown,
  ...props
}: InputClearButtonProps) => (
  <button
    ref={ref}
    type={type}
    data-slot="clear-button"
    className={cn(inputClearButtonVariants, className)}
    aria-label={clearLabel}
    onMouseDown={(event) => {
      keepInputFocused(event);
      onMouseDown?.(event);
    }}
    {...props}
  >
    <CrossIcon />
  </button>
);

InputClearButton.displayName = "InputClearButton";

type InputAppendIconProps = Readonly<{
  status?: InputStatus | null;
  /** When set, the icon renders as a real button (e.g. a search trigger). */
  onClick?: () => void;
  /** Accessible name for the button form. */
  label?: string;
  children: ReactNode;
}>;

const InputAppendIcon = ({
  status,
  onClick,
  label,
  children,
}: InputAppendIconProps) => {
  if (onClick == null) {
    return (
      <span
        aria-hidden
        className={inputAppendIconVariants({ status })}
        data-slot="append-icon"
      >
        {children}
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        inputAppendIconVariants({ status }),
        "focus-visible:outline-border-input-focused pointer-events-auto cursor-pointer rounded-none border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed",
      )}
      data-slot="append-icon"
    >
      {children}
    </button>
  );
};

InputAppendIcon.displayName = "InputAppendIcon";

type InputControlProps = Omit<
  ComponentPropsWithRef<typeof InputPrimitiveControl>,
  "prefix"
> &
  VariantProps<typeof inputControlVariants> & {
    inputId: string;
    appendIcon: ReactNode | null;
    showAppendIcon: boolean;
    showClearButton: boolean;
    clearLabel: string;
    onClear: () => void;
    onAppendIconClick?: () => void;
    appendIconLabel?: string;
    inputRef: Ref<HTMLInputElement>;
    prefix?: ReactNode;
  };

export const InputControl = ({
  inputId,
  status = "default",
  hideFocusRing = false,
  appendIcon,
  showAppendIcon,
  showClearButton,
  clearLabel,
  onClear,
  onAppendIconClick,
  appendIconLabel,
  inputRef,
  disabled,
  placeholder,
  className,
  value,
  defaultValue,
  onInput,
  prefix,
  ...inputProps
}: InputControlProps) => {
  const hasValueFromProps = resolveHasValueFromProps(value, defaultValue);

  const handleInput = (event: InputEvent<HTMLInputElement>) => {
    syncInputHasValueAttribute(event.currentTarget);
    onInput?.(event);
  };

  const handleClearClick = () => {
    onClear();
    resolveInputRef(inputRef)?.focus();
  };

  return (
    <div
      className={cn(inputControlVariants({ status, hideFocusRing }), className)}
    >
      {prefix ?? null}
      <InputPrimitiveControl
        ref={inputRef}
        id={inputId}
        disabled={disabled}
        placeholder={placeholder}
        className={inputControlInputVariants({ status })}
        value={value}
        defaultValue={defaultValue}
        {...(hasValueFromProps === true ? { "data-has-value": "" } : {})}
        onInput={handleInput}
        {...inputProps}
      />
      {showClearButton ? (
        <InputClearButton clearLabel={clearLabel} onClick={handleClearClick} />
      ) : null}
      {showAppendIcon && appendIcon != null ? (
        <InputAppendIcon
          status={status}
          onClick={onAppendIconClick}
          label={appendIconLabel}
        >
          {appendIcon}
        </InputAppendIcon>
      ) : null}
    </div>
  );
};

InputControl.displayName = "InputControl";

type InputDescriptionProps = Readonly<{
  id?: string;
  children: string;
  status?: InputStatus;
  disabled?: boolean;
}> &
  VariantProps<typeof inputDescriptionVariants>;

const descriptionIconClassName = cn("shrink-0");

export const InputDescription = ({
  id,
  children,
  status = "default",
  disabled = false,
}: InputDescriptionProps) => (
  <div className={inputDescriptionGroupVariants}>
    {status === "error" ? (
      <ExclamationTriangleIcon
        className={cn(descriptionIconClassName, "text-text-base-destructive")}
      />
    ) : null}
    {status === "success" ? (
      <CheckCircledIcon
        className={cn(descriptionIconClassName, "text-text-base-success")}
      />
    ) : null}
    <p
      className={inputDescriptionVariants({ status, disabled })}
      id={id}
      role={descriptionLiveRole(status)}
    >
      {children}
    </p>
  </div>
);
