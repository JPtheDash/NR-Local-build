"use client";

import { useId } from "react";
import type { ReactNode } from "react";

import { Label } from "@/components/Label/Label";
import { InputDescription } from "@/components/ui/input/input-components";
import type { InputStatus } from "@/components/ui/input/input";
import { inputLabelVariants } from "@/components/ui/input/input-variants";
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select/select";
import { cn } from "@/lib/cn";

export type SelectFieldProps = Readonly<{
  id?: string;
  label?: string;
  description?: string;
  status?: InputStatus;
  placeholder?: string;
  children: ReactNode;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
  triggerLabel?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  required?: boolean;
  name?: string;
}>;

export const SelectField = ({
  id,
  label,
  description,
  status = "default",
  placeholder,
  children,
  className,
  triggerClassName,
  contentClassName,
  triggerLabel,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  disabled,
  required,
  name,
}: SelectFieldProps) => {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const descriptionId = useId();

  const describedBy =
    status === "error" || description == null ? undefined : descriptionId;
  const errorMessageId =
    status === "error" && description != null ? descriptionId : undefined;

  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      {label == null ? null : (
        <Label
          className={inputLabelVariants({
            status,
            disabled: disabled === true,
          })}
          htmlFor={triggerId}
          size="md"
        >
          {label}
        </Label>
      )}
      <Select
        defaultOpen={defaultOpen}
        defaultValue={defaultValue}
        disabled={disabled}
        name={name}
        onOpenChange={onOpenChange}
        onValueChange={onValueChange}
        open={open}
        required={required}
        value={value}
      >
        <SelectTrigger
          aria-describedby={describedBy}
          aria-errormessage={errorMessageId}
          aria-invalid={status === "error" ? true : undefined}
          aria-label={label == null ? triggerLabel : undefined}
          className={triggerClassName}
          id={triggerId}
          status={status}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent className={contentClassName}>{children}</SelectContent>
      </Select>
      {description == null ? null : (
        <InputDescription
          disabled={disabled === true}
          id={descriptionId}
          status={status}
        >
          {description}
        </InputDescription>
      )}
    </div>
  );
};

SelectField.displayName = "SelectField";
