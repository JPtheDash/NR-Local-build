"use client";

import { Slot } from "@radix-ui/react-slot";
import type { VariantProps } from "class-variance-authority";
import { Children, cloneElement, isValidElement } from "react";
import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";

import { buttonVariants } from "@/components/Button/button-variants";
import type {
  ButtonSize,
  ButtonVariant,
} from "@/components/Button/button-variants";
import { cn } from "@/lib/cn";

export type {
  ButtonSize,
  ButtonVariant,
} from "@/components/Button/button-variants";

export type ButtonProps = ComponentPropsWithRef<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    leftIcon?: ReactNode;
    rightIcon?: ReactNode;
    icon?: ReactNode;
    srText?: string;
  };

function isSlottableElement(
  node: ReactNode,
): node is ReactElement<{ children?: ReactNode }> {
  return isValidElement(node);
}

function mergeAsChildContent(
  onlyChild: ReactElement<{ children?: ReactNode }>,
  content: ReactNode,
): ReactElement {
  /* eslint-disable-next-line @eslint-react/no-clone-element -- intentional cloneElement for Slot composition */
  return cloneElement(onlyChild, {
    children: content,
  });
}

function isIconVariant(
  v: ButtonVariant | undefined,
): v is
  "icon-primary" | "icon-promotional" | "icon-secondary" | "icon-tertiary" {
  return (
    v === "icon-primary" ||
    v === "icon-promotional" ||
    v === "icon-secondary" ||
    v === "icon-tertiary"
  );
}

const iconWrapperClassName = (variant: ButtonVariant, size: ButtonSize) =>
  cn(
    "inline-flex shrink-0 items-center justify-center",
    size === "sm" ? "size-3" : "size-4",
    variant === "primary" &&
      "text-text-button-primary-regular-icon-default hover:text-text-button-primary-regular-icon-hover active:text-text-button-primary-regular-icon-active group-disabled:text-text-button-primary-regular-icon-disabled",
    variant === "promotional" &&
      "text-text-button-primary-promotional-icon-default hover:text-text-button-primary-promotional-icon-hover active:text-text-button-primary-promotional-icon-active group-disabled:text-text-button-primary-promotional-icon-disabled",
    variant === "secondary" &&
      "text-text-button-secondary-icon-default hover:text-text-button-secondary-icon-hover active:text-text-button-secondary-icon-active group-disabled:text-text-button-secondary-icon-disabled group-data-[state=open]:text-text-button-secondary-icon-hover",
    variant === "tertiary" &&
      "text-text-button-tertiary-icon-default hover:text-text-button-tertiary-icon-hover active:text-text-button-tertiary-icon-active group-disabled:text-text-button-tertiary-icon-disabled",
  );

type ButtonSlotProps = Readonly<{
  ref: ButtonProps["ref"];
  mergedClassName: string;
  restProps: Omit<
    ButtonProps,
    | "ref"
    | "className"
    | "variant"
    | "size"
    | "fullWidth"
    | "asChild"
    | "type"
    | "leftIcon"
    | "rightIcon"
    | "icon"
    | "srText"
    | "children"
  >;
  slotContent: ReactNode;
}>;

function ButtonSlot({
  ref,
  mergedClassName,
  restProps,
  slotContent,
}: ButtonSlotProps) {
  return (
    <Slot ref={ref} className={mergedClassName} {...restProps}>
      {slotContent}
    </Slot>
  );
}

type AsChildIconProps = Readonly<
  {
    mergedClassName: string;
    onlyChild: ReactElement<{ children?: ReactNode }>;
    icon: ReactNode | undefined;
  } & Pick<ButtonSlotProps, "ref" | "restProps">
>;

function ButtonAsChildIcon({
  ref,
  mergedClassName,
  restProps,
  onlyChild,
  icon,
}: AsChildIconProps) {
  const slottedChild =
    icon == null
      ? onlyChild
      : // eslint-disable-next-line local/no-react-node-as-function-call -- Special case as we are actually creating a cloned element, not a new component in the tree
        mergeAsChildContent(
          onlyChild,
          <>
            {onlyChild.props.children}
            {icon}
          </>,
        );

  return (
    <ButtonSlot
      ref={ref}
      mergedClassName={mergedClassName}
      restProps={restProps}
      slotContent={slottedChild}
    />
  );
}

type AsChildTextProps = Readonly<
  {
    mergedClassName: string;
    onlyChild: ReactElement<{ children?: ReactNode }>;
    leftIcon: ReactNode | undefined;
    rightIcon: ReactNode | undefined;
    resolvedVariant: ButtonVariant;
    resolvedSize: ButtonSize;
  } & Pick<ButtonSlotProps, "ref" | "restProps">
>;

function ButtonAsChildText({
  ref,
  mergedClassName,
  restProps,
  onlyChild,
  leftIcon,
  rightIcon,
  resolvedVariant,
  resolvedSize,
}: AsChildTextProps) {
  // eslint-disable-next-line local/no-react-node-as-function-call -- Special case as we are actually creating a cloned element, not a new component in the tree
  const slottedChild = mergeAsChildContent(
    onlyChild,
    <>
      {leftIcon == null ? null : (
        <span className={iconWrapperClassName(resolvedVariant, resolvedSize)}>
          {leftIcon}
        </span>
      )}
      {onlyChild.props.children}
      {rightIcon == null ? null : (
        <span className={iconWrapperClassName(resolvedVariant, resolvedSize)}>
          {rightIcon}
        </span>
      )}
    </>,
  );

  return (
    <ButtonSlot
      ref={ref}
      mergedClassName={mergedClassName}
      restProps={restProps}
      slotContent={slottedChild}
    />
  );
}

type NativeIconProps = Readonly<
  Pick<ButtonProps, "ref" | "type" | "srText"> & {
    mergedClassName: string;
    restProps: Omit<
      ButtonProps,
      | "ref"
      | "className"
      | "variant"
      | "size"
      | "fullWidth"
      | "asChild"
      | "type"
      | "leftIcon"
      | "rightIcon"
      | "icon"
      | "srText"
      | "children"
    >;
    content: ReactNode;
  }
>;

function ButtonNativeIcon({
  ref,
  type,
  mergedClassName,
  restProps,
  content,
  srText,
}: NativeIconProps) {
  return (
    <button ref={ref} type={type} className={mergedClassName} {...restProps}>
      {content}
      {srText == null ? null : <span className="sr-only">{srText}</span>}
    </button>
  );
}

type NativeTextProps = Readonly<
  Pick<ButtonProps, "ref" | "type" | "leftIcon" | "rightIcon"> & {
    mergedClassName: string;
    resolvedVariant: ButtonVariant;
    resolvedSize: ButtonSize;
    restProps: NativeIconProps["restProps"];
    label: ReactNode;
  }
>;

function ButtonNativeText({
  ref,
  type,
  mergedClassName,
  restProps,
  leftIcon,
  rightIcon,
  label,
  resolvedVariant,
  resolvedSize,
}: NativeTextProps) {
  return (
    <button ref={ref} type={type} className={mergedClassName} {...restProps}>
      {leftIcon == null ? null : (
        <span className={iconWrapperClassName(resolvedVariant, resolvedSize)}>
          {leftIcon}
        </span>
      )}
      {label}
      {rightIcon == null ? null : (
        <span className={iconWrapperClassName(resolvedVariant, resolvedSize)}>
          {rightIcon}
        </span>
      )}
    </button>
  );
}

export const Button = ({
  ref,
  className,
  variant = "primary",
  size = "md",
  fullWidth = false,
  asChild = false,
  type = "button",
  leftIcon,
  rightIcon,
  icon,
  srText,
  children,
  ...restProps
}: ButtonProps) => {
  const resolvedVariant = variant ?? "primary";
  const resolvedSize = size ?? "md";
  const resolvedFullWidth = fullWidth ?? false;
  const iconMode = isIconVariant(resolvedVariant);

  const mergedClassName = cn(
    buttonVariants({
      variant: resolvedVariant,
      size: resolvedSize,
      fullWidth: resolvedFullWidth,
    }),
    className,
  );

  if (asChild) {
    /* eslint-disable-next-line @eslint-react/no-children-only -- asChild contract: exactly one element to merge */
    const onlyChild = Children.only(children);
    if (!isSlottableElement(onlyChild)) {
      throw new Error(
        "Button with asChild expects a single React element child.",
      );
    }

    if (iconMode) {
      return (
        <ButtonAsChildIcon
          ref={ref}
          mergedClassName={mergedClassName}
          restProps={restProps}
          onlyChild={onlyChild}
          icon={icon}
        />
      );
    }

    return (
      <ButtonAsChildText
        ref={ref}
        mergedClassName={mergedClassName}
        restProps={restProps}
        onlyChild={onlyChild}
        leftIcon={leftIcon}
        rightIcon={rightIcon}
        resolvedVariant={resolvedVariant}
        resolvedSize={resolvedSize}
      />
    );
  }

  if (iconMode) {
    return (
      <ButtonNativeIcon
        ref={ref}
        type={type}
        mergedClassName={mergedClassName}
        restProps={restProps}
        content={icon ?? children}
        srText={srText}
      />
    );
  }

  return (
    <ButtonNativeText
      ref={ref}
      type={type}
      mergedClassName={mergedClassName}
      restProps={restProps}
      leftIcon={leftIcon}
      rightIcon={rightIcon}
      label={children}
      resolvedVariant={resolvedVariant}
      resolvedSize={resolvedSize}
    />
  );
};

Button.displayName = "Button";
