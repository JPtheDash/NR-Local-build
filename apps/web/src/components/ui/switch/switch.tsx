"use client";

import * as SwitchPrimitive from "@radix-ui/react-switch";
import { useId } from "react";
import type { ComponentPropsWithRef } from "react";

import { cn } from "@/lib/cn";
import { isReadOnlyToggleKey } from "@/lib/prevent-read-only-toggle";

const focusRingClassName = cn(
  "focus-visible:shadow-[inset_0_0_0_2px_var(--colors-border-focus-inner)] focus-visible:outline-2 focus-visible:outline-offset-[4.5px] focus-visible:outline-(--colors-border-focus-outer) focus-visible:outline-dashed",
);

const switchTrackClassName = cn(
  "inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 motion-safe:transition-colors",
  "bg-bg-switch-default data-[state=checked]:bg-bg-switch-selected",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "aria-readonly:cursor-default",
  focusRingClassName,
  "focus-visible:rounded-full",
);

const switchThumbClassName = cn(
  "pointer-events-none block size-5 rounded-full bg-text-switch-default shadow-[0_1px_2px_-1px_var(--box-shadow-base),0_4px_4px_0_var(--box-shadow-base)] ring-0 motion-safe:transition-transform",
  "data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0",
);

const switchControlWrapperClassName = cn("flex shrink-0 items-center py-0.5");

const switchFieldClassName = cn("flex items-start gap-2");

const switchDescriptionClassName = cn(
  "body-md-regular text-text-base-secondary",
);

const switchDescriptionDisabledClassName = cn("text-text-input-base-disabled");

const switchLabelClassName = cn("label-md-medium");

export type SwitchProps = Readonly<
  ComponentPropsWithRef<typeof SwitchPrimitive.Root> & {
    readOnly?: boolean;
  }
>;

export const Switch = ({
  ref,
  className,
  readOnly = false,
  disabled,
  ...props
}: SwitchProps) => {
  return (
    <SwitchPrimitive.Root
      ref={ref}
      className={cn(switchTrackClassName, className)}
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
        if (readOnly) {
          event.preventDefault();
          return;
        }
        props.onClick?.(event);
      }}
      onKeyDown={(event) => {
        if (readOnly && isReadOnlyToggleKey(event)) {
          event.preventDefault();
          return;
        }
        props.onKeyDown?.(event);
      }}
      onPointerDown={(event) => {
        if (readOnly) {
          event.preventDefault();
          return;
        }
        props.onPointerDown?.(event);
      }}
    >
      <SwitchPrimitive.Thumb className={switchThumbClassName} />
    </SwitchPrimitive.Root>
  );
};

Switch.displayName = "Switch";

export type SwitchFieldProps = Readonly<
  Omit<SwitchProps, "id"> & {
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

export const SwitchField = ({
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
  ...switchProps
}: SwitchFieldProps) => {
  const generatedId = useId();
  const descriptionId = useId();
  const controlId = idProp ?? generatedId;
  const labelElementId = `${controlId}-label`;

  return (
    <div className={cn(switchFieldClassName, fieldClassName)}>
      <div className={switchControlWrapperClassName}>
        <Switch
          ref={ref}
          aria-describedby={description ? descriptionId : undefined}
          aria-labelledby={readOnly && label ? labelElementId : undefined}
          className={className}
          id={controlId}
          readOnly={readOnly}
          {...switchProps}
        />
      </div>
      <SwitchFieldText
        controlId={controlId}
        description={description}
        descriptionClassName={descriptionClassName}
        descriptionId={descriptionId}
        disabled={switchProps.disabled}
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

SwitchField.displayName = "SwitchField";

type SwitchFieldTextProps = Readonly<{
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

const SwitchFieldText = ({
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
}: SwitchFieldTextProps) => {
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
            className={cn(switchLabelClassName, labelClassName)}
          >
            {label}
          </span>
        ) : (
          // Shared Label has no medium weight; Figma specifies label/md/medium.
          <label
            className={cn(switchLabelClassName, labelClassName)}
            htmlFor={controlId}
          >
            {label}
          </label>
        ))}
      {showDescriptionText && (
        <p
          id={descriptionId}
          className={cn(
            switchDescriptionClassName,
            disabled && switchDescriptionDisabledClassName,
            descriptionClassName,
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
};
