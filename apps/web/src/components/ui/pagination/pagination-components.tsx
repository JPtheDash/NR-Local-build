import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps, MouseEvent } from "react";

import { ChevronLeftIcon } from "@/components/icons/chevron-left";
import { ChevronRightIcon } from "@/components/icons/chevron-right";
import { DotsHorizontalIcon } from "@/components/icons/dots-horizontal";
import { cn } from "@/lib/cn";

const preventDefaultOnClick = (event: MouseEvent<HTMLAnchorElement>) => {
  event.preventDefault();
};

const omitKeys = <T extends object, K extends keyof T>(
  value: T,
  ...keys: readonly K[]
): Omit<T, K> => {
  const result = { ...value };
  for (const key of keys) {
    delete result[key];
  }
  return result;
};

const isPaginationLinkAnchor = (
  props: PaginationLinkProps,
): props is PaginationLinkAsAnchorProps => props.href !== undefined;

const isPaginationEdgeNavAnchor = (
  props: PaginationEdgeNavProps,
): props is PaginationEdgeNavAsAnchorProps => props.href !== undefined;

export const PaginationRoot = ({
  className,
  ...props
}: ComponentProps<"nav">) => (
  <nav
    aria-label="Pagination"
    className={cn("flex w-full justify-center", className)}
    {...props}
  />
);

export const PaginationContent = ({
  className,
  ...props
}: ComponentProps<"ul">) => (
  <ul
    className={cn(
      "flex list-none flex-row items-start justify-center gap-1 p-0",
      className,
    )}
    role="list"
    {...props}
  />
);

export const PaginationItem = ({
  className,
  ...props
}: ComponentProps<"li">) => (
  <li className={cn("m-0 flex shrink-0 p-0", className)} {...props} />
);

export const PaginationEllipsis = ({
  className,
  ...props
}: ComponentProps<"span">) => (
  <span
    aria-hidden="true"
    className={cn(
      "flex size-10 shrink-0 items-center justify-center",
      "text-text-pagination-icon-default",
      className,
    )}
    {...props}
  >
    <DotsHorizontalIcon className="size-4 shrink-0" />
  </span>
);

type PaginationLinkSharedProps = {
  asChild?: boolean;
  isActive?: boolean;
};

type PaginationLinkAsAnchorProps = PaginationLinkSharedProps & {
  href: string;
} & Omit<ComponentProps<"a">, keyof PaginationLinkSharedProps | "href">;

type PaginationLinkAsButtonProps = PaginationLinkSharedProps & {
  href?: never;
} & Omit<
    ComponentProps<"button">,
    keyof PaginationLinkSharedProps | "type" | "href"
  >;

export type PaginationLinkProps =
  PaginationLinkAsAnchorProps | PaginationLinkAsButtonProps;

const paginationLinkSurfaceClassName = (isActive: boolean | undefined) =>
  cn(
    "flex size-10 shrink-0 items-center justify-center rounded-base border border-transparent body-md-medium transition-colors",
    !isActive && "cursor-pointer",
    "bg-bg-pagination-default text-text-pagination-base-default",
    "hover:bg-bg-pagination-hover hover:text-text-pagination-base-hover",
    "active:bg-bg-pagination-active active:text-text-pagination-base-active",
    "focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--colors-border-focus-outer)]",
    isActive &&
      cn(
        "cursor-default border border-border-pagination-selected bg-bg-pagination-selected text-text-pagination-base-selected",
        "hover:bg-bg-pagination-selected hover:text-text-pagination-base-selected",
        "active:border-border-pagination-selected active:bg-bg-pagination-active active:text-text-pagination-base-active",
      ),
  );

export const PaginationLink = (props: PaginationLinkProps) => {
  const surfaceClassName = cn(
    paginationLinkSurfaceClassName(props.isActive),
    props.className,
  );
  const dataActive = props.isActive ? "true" : undefined;
  const activeAriaProps = props.isActive
    ? { "aria-current": "page" as const, "aria-disabled": true, tabIndex: -1 }
    : {};

  if (props.asChild) {
    const { children, onClick } = props;
    const inertOnClick = props.isActive ? undefined : onClick;
    const slotProps = omitKeys(
      props,
      "asChild",
      "children",
      "className",
      "href",
      "isActive",
      "onClick",
    );

    return (
      <Slot
        className={surfaceClassName}
        data-active={dataActive}
        onClick={inertOnClick}
        {...slotProps}
        {...activeAriaProps}
      >
        {children}
      </Slot>
    );
  }

  if (isPaginationLinkAnchor(props)) {
    const { href, children, onClick, ...anchorProps } = props;

    return (
      <a
        className={surfaceClassName}
        data-active={dataActive}
        href={href}
        onClick={props.isActive ? preventDefaultOnClick : onClick}
        {...anchorProps}
        {...activeAriaProps}
      >
        {children}
      </a>
    );
  }

  const { children, onClick, ...buttonProps } = props;
  const inertOnClick = props.isActive ? undefined : onClick;

  return (
    <button
      className={surfaceClassName}
      data-active={dataActive}
      onClick={inertOnClick}
      type="button"
      {...buttonProps}
      {...activeAriaProps}
    >
      {children}
    </button>
  );
};

const paginationEdgeSurfaceClassName = cn(
  // eslint-disable-next-line better-tailwindcss/no-restricted-classes -- Pixel size required for correct layout per designs
  "group flex h-10 w-[120px] shrink-0 items-center justify-center gap-1 rounded-base px-4 py-2 body-md-medium transition-colors",
  "bg-bg-pagination-default text-text-pagination-base-default",
  "hover:bg-bg-pagination-hover hover:text-text-pagination-base-hover",
  "active:bg-bg-pagination-active active:text-text-pagination-base-active",
  "focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--colors-border-focus-outer)]",
);

const paginationEdgeIconClassName = cn(
  "size-4 shrink-0 text-text-pagination-icon-default transition-colors",
  "group-hover:text-text-pagination-icon-hover",
  "group-active:text-text-pagination-icon-active",
);

type PaginationEdgeVariant = "next" | "previous";

const paginationEdgeAria = {
  next: {
    goTo: "Go to next page",
    unavailable: "Next page (unavailable)",
  },
  previous: {
    goTo: "Go to previous page",
    unavailable: "Previous page (unavailable)",
  },
} as const;

type PaginationEdgeNavSharedProps = {
  asChild?: boolean;
  disabled?: boolean;
  variant: PaginationEdgeVariant;
};

type PaginationEdgeNavAsAnchorProps = PaginationEdgeNavSharedProps & {
  href: string;
} & Omit<ComponentProps<"a">, keyof PaginationEdgeNavSharedProps | "href">;

type PaginationEdgeNavAsButtonProps = PaginationEdgeNavSharedProps & {
  href?: never;
} & Omit<
    ComponentProps<"button">,
    keyof PaginationEdgeNavSharedProps | "type" | "href"
  >;

export type PaginationEdgeNavProps =
  PaginationEdgeNavAsAnchorProps | PaginationEdgeNavAsButtonProps;

export const PaginationEdgeNav = (props: PaginationEdgeNavProps) => {
  const aria =
    props.variant === "next"
      ? paginationEdgeAria.next
      : paginationEdgeAria.previous;

  const defaultContent =
    props.variant === "previous" ? (
      <>
        <ChevronLeftIcon className={paginationEdgeIconClassName} />
        <span>Previous</span>
      </>
    ) : (
      <>
        <span>Next</span>
        <ChevronRightIcon className={paginationEdgeIconClassName} />
      </>
    );

  const content = props.asChild ? props.children : defaultContent;
  const surfaceClassName = cn(
    paginationEdgeSurfaceClassName,
    props.disabled && "cursor-not-allowed opacity-60",
    props.className,
  );
  const ariaLabel = props.disabled ? aria.unavailable : aria.goTo;
  const disabledAriaProps =
    props.disabled && !props.asChild
      ? { "aria-disabled": "true" as const, tabIndex: -1 }
      : {};

  if (props.asChild) {
    const { onClick } = props;
    const slotProps = omitKeys(
      props,
      "asChild",
      "children",
      "className",
      "disabled",
      "href",
      "onClick",
      "variant",
    );

    return (
      <Slot
        aria-label={aria.goTo}
        className={cn(paginationEdgeSurfaceClassName, props.className)}
        onClick={onClick}
        {...slotProps}
      >
        {content}
      </Slot>
    );
  }

  if (isPaginationEdgeNavAnchor(props)) {
    const { href, onClick, ...anchorProps } = props;

    return (
      <a
        aria-label={ariaLabel}
        className={surfaceClassName}
        href={href}
        onClick={props.disabled ? preventDefaultOnClick : onClick}
        {...anchorProps}
        {...disabledAriaProps}
      >
        {content}
      </a>
    );
  }

  const { onClick, ...buttonProps } = props;
  const inertOnClick = props.disabled ? undefined : onClick;

  return (
    <button
      aria-label={ariaLabel}
      className={surfaceClassName}
      onClick={inertOnClick}
      type="button"
      {...buttonProps}
      {...disabledAriaProps}
    >
      {content}
    </button>
  );
};

export type PaginationNextProps =
  | Omit<PaginationEdgeNavAsAnchorProps, "variant">
  | Omit<PaginationEdgeNavAsButtonProps, "variant">;

export const PaginationNext = (props: PaginationNextProps) => (
  <PaginationEdgeNav variant="next" {...props} />
);

export type PaginationPreviousProps =
  | Omit<PaginationEdgeNavAsAnchorProps, "variant">
  | Omit<PaginationEdgeNavAsButtonProps, "variant">;

export const PaginationPrevious = (props: PaginationPreviousProps) => (
  <PaginationEdgeNav variant="previous" {...props} />
);
