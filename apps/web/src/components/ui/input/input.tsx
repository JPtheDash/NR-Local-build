"use client";

import type { VariantProps } from "class-variance-authority";
import { useId, useImperativeHandle, useRef } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";

import { SearchIcon } from "@/components/icons/search";
import {
  InputControl,
  InputDescription,
} from "@/components/ui/input/input-components";
import {
  clearNativeInputValue,
  resolveInputAria,
} from "@/components/ui/input/input-field-state";
import type { inputControlVariants } from "@/components/ui/input/input-variants";
import {
  inputLabelVariants,
  inputVariants,
} from "@/components/ui/input/input-variants";
import { cn } from "@/lib/cn";

export type InputVariant = "default";

export type { InputStatus } from "@/components/ui/input/input-field-state";

export type InputProps = ComponentPropsWithRef<"input"> &
  VariantProps<typeof inputControlVariants> & {
    label?: string;
    description?: string;
    appendIcon?: ReactNode | null;
    showAppendIcon?: boolean;
    /** Makes the append icon an actual button (e.g. a search trigger). */
    onAppendIconClick?: () => void;
    /** Accessible name for the append icon button. */
    appendIconLabel?: string;
    showClearButton?: boolean;
    onClear?: () => void;
    clearLabel?: string;
    controlClassName?: string;
  };

export const Input = ({
  ref,
  className,
  status = "default",
  hideFocusRing = false,
  id,
  label,
  description,
  appendIcon,
  showAppendIcon = true,
  onAppendIconClick,
  appendIconLabel,
  showClearButton = true,
  onClear,
  clearLabel = "Clear",
  controlClassName,
  disabled,
  placeholder,
  ...inputProps
}: InputProps) => {
  const {
    "aria-describedby": ariaDescribedByFromProps,
    "aria-errormessage": ariaErrorMessageFromProps,
    "aria-invalid": ariaInvalidFromProps,
    value,
    defaultValue,
    ...restInputProps
  } = inputProps;

  const generatedId = useId();
  const inputId = id ?? generatedId;
  const resolvedStatus = status ?? "default";
  const descriptionId =
    description == null ? undefined : `${inputId}-description`;
  const localRef = useRef<HTMLInputElement>(null);

  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
  useImperativeHandle(ref, () => localRef.current as HTMLInputElement);

  const resolvedAppendIcon =
    appendIcon === null ? null : (appendIcon ?? <SearchIcon />);

  const handleClear = () => {
    if (onClear != null) {
      onClear();
      return;
    }
    const element = localRef.current;
    if (element != null) {
      clearNativeInputValue(element);
    }
  };

  const resolvedShowClearButton = showClearButton && !disabled;
  const { describedBy, errorMessageId, invalid } = resolveInputAria({
    status: resolvedStatus,
    descriptionId,
    ariaDescribedByFromProps,
    ariaErrorMessageFromProps,
    ariaInvalidFromProps,
  });

  return (
    <div
      className={cn(
        inputVariants,
        disabled === true && "cursor-not-allowed",
        className,
      )}
    >
      {label && (
        <label
          className={inputLabelVariants({
            status: resolvedStatus,
            disabled: disabled === true,
          })}
          htmlFor={inputId}
        >
          {label}
        </label>
      )}
      <InputControl
        inputId={inputId}
        status={resolvedStatus}
        hideFocusRing={hideFocusRing}
        className={controlClassName}
        appendIcon={resolvedAppendIcon}
        showAppendIcon={showAppendIcon}
        onAppendIconClick={onAppendIconClick}
        appendIconLabel={appendIconLabel}
        showClearButton={resolvedShowClearButton}
        clearLabel={clearLabel}
        onClear={handleClear}
        inputRef={localRef}
        disabled={disabled}
        placeholder={placeholder}
        value={value}
        defaultValue={defaultValue}
        aria-describedby={describedBy}
        aria-errormessage={errorMessageId}
        aria-invalid={invalid}
        {...restInputProps}
      />
      {description == null ? null : (
        <InputDescription
          disabled={disabled === true}
          id={descriptionId}
          status={resolvedStatus}
        >
          {description}
        </InputDescription>
      )}
    </div>
  );
};

Input.displayName = "Input";
