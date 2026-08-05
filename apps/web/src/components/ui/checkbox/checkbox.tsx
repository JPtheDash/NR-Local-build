"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { useId } from "react";
import type { ComponentPropsWithRef } from "react";

import { Label } from "@/components/Label/Label";
import { CheckboxIndicator } from "@/components/ui/checkbox/CheckboxIndicator";
import {
  checkboxControlVariants,
  checkboxDescriptionClassName,
  checkboxDescriptionDisabledClassName,
  checkboxFieldClassName,
} from "@/components/ui/checkbox/checkbox-variants";
import type { CheckboxVariant } from "@/components/ui/checkbox/checkbox-variants";
import { cn } from "@/lib/cn";
import {
  isReadOnlyToggleKey,
  preventReadOnlyToggle,
} from "@/lib/prevent-read-only-toggle";

export type CheckboxProps = Readonly<
  ComponentPropsWithRef<typeof CheckboxPrimitive.Root> & {
    readOnly?: boolean;
    variant?: CheckboxVariant;
  }
>;

export const Checkbox = ({
  ref,
  className,
  readOnly = false,
  disabled,
  variant = "default",
  ...props
}: CheckboxProps) => {
  return (
    <CheckboxPrimitive.Root
      ref={ref}
      className={cn("group", checkboxControlVariants({ variant }), className)}
      {...props}
      aria-readonly={readOnly || undefined}
      disabled={disabled}
      onCheckedChange={(checked) => {
        if (readOnly) {
          return;
        }
        props.onCheckedChange?.(checked);
      }}
      onClick={(event) => {
        preventReadOnlyToggle(readOnly, event);
        props.onClick?.(event);
      }}
      onKeyDown={(event) => {
        if (readOnly && isReadOnlyToggleKey(event)) {
          event.preventDefault();
        }
        props.onKeyDown?.(event);
      }}
      onPointerDown={(event) => {
        preventReadOnlyToggle(readOnly, event);
        props.onPointerDown?.(event);
      }}
    >
      <CheckboxIndicator variant={variant} />
    </CheckboxPrimitive.Root>
  );
};

Checkbox.displayName = "Checkbox";

export type CheckboxFieldProps = Readonly<
  Omit<CheckboxProps, "id"> & {
    id?: string;
    label?: string;
    description?: string;
    showLabel?: boolean;
    showDescription?: boolean;
    fieldClassName?: string;
    labelClassName?: string;
    descriptionClassName?: string;
  }
>;

export const CheckboxField = ({
  ref,
  id: idProp,
  label,
  description,
  showLabel = true,
  showDescription = true,
  fieldClassName,
  labelClassName,
  descriptionClassName,
  className,
  readOnly = false,
  variant = "default",
  ...checkboxProps
}: CheckboxFieldProps) => {
  const generatedId = useId();
  const descriptionId = useId();
  const controlId = idProp ?? generatedId;
  const labelElementId = `${controlId}-label`;

  return (
    <div className={cn(checkboxFieldClassName, fieldClassName)}>
      <div className="flex shrink-0 items-center py-0.5">
        <Checkbox
          ref={ref}
          aria-describedby={description ? descriptionId : undefined}
          aria-labelledby={readOnly && label ? labelElementId : undefined}
          className={className}
          id={controlId}
          readOnly={readOnly}
          variant={variant}
          {...checkboxProps}
        />
      </div>
      <CheckboxFieldText
        controlId={controlId}
        description={description}
        descriptionClassName={descriptionClassName}
        descriptionId={descriptionId}
        disabled={checkboxProps.disabled}
        label={label}
        labelClassName={labelClassName}
        labelElementId={labelElementId}
        readOnly={readOnly}
        showDescription={showDescription}
        showLabel={showLabel}
      />
    </div>
  );
};

CheckboxField.displayName = "CheckboxField";

type CheckboxFieldTextProps = Readonly<{
  controlId: string;
  descriptionId: string;
  labelElementId: string;
  label?: string;
  description?: string;
  showLabel: boolean;
  showDescription: boolean;
  readOnly: boolean;
  disabled?: boolean;
  labelClassName?: string;
  descriptionClassName?: string;
}>;

const CheckboxFieldText = ({
  controlId,
  descriptionId,
  labelElementId,
  label,
  description,
  showLabel,
  showDescription,
  readOnly,
  disabled,
  labelClassName,
  descriptionClassName,
}: CheckboxFieldTextProps) => {
  const showLabelText = showLabel && label;
  const showDescriptionText = showDescription && description;

  if (!showLabelText && !showDescriptionText) {
    return null;
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col justify-center">
      {showLabelText &&
        (readOnly ? (
          <span
            id={labelElementId}
            className={cn("label-lg-regular", labelClassName)}
          >
            {label}
          </span>
        ) : (
          <Label className={labelClassName} htmlFor={controlId} size="lg">
            {label}
          </Label>
        ))}
      {showDescriptionText && (
        <p
          id={descriptionId}
          className={cn(
            checkboxDescriptionClassName,
            disabled && checkboxDescriptionDisabledClassName,
            descriptionClassName,
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
};
