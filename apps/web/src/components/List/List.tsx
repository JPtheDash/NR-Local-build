import type { ReactNode } from "react";

import {
  listItemTextVariants,
  listItemVariants,
  listMarkerVariants,
  listOrderedNumberVariants,
} from "@/components/List/list-variants";
import type { ListSize, ListVariant } from "@/components/List/list-variants";
import { CheckIcon } from "@/components/icons/check";
import { cn } from "@/lib/cn";

export type ListProps = Readonly<{
  items: readonly ReactNode[];
  variant?: ListVariant;
  size?: ListSize;
  className?: string;
}>;

function formatOrdinal(index: number) {
  return String(index + 1).padStart(2, "0");
}

function ListItemMarker({
  variant,
  size,
  index,
}: Readonly<{ variant: ListVariant; size: ListSize; index: number }>) {
  if (variant === "check") {
    return <CheckIcon className={listMarkerVariants({ size })} />;
  }
  if (variant === "unordered") {
    return (
      <span aria-hidden="true" className={listMarkerVariants({ size })}>
        <span className={"size-1.5 rounded-full bg-current"} />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={listOrderedNumberVariants({ size })}>
      {formatOrdinal(index)}
    </span>
  );
}

export const List = ({
  items,
  variant = "check",
  size = "lg",
  className,
}: ListProps) => {
  const ListTag = variant === "ordered" ? "ol" : "ul";

  return (
    <ListTag className={cn("flex list-none flex-col gap-3 pl-0", className)}>
      {items.map((item, index) => (
        // eslint-disable-next-line @eslint-react/no-array-index-key -- items are plain content with no stable identity
        <li className={listItemVariants({ variant, size })} key={index}>
          <ListItemMarker index={index} size={size} variant={variant} />
          <span className={listItemTextVariants({ size })}>{item}</span>
        </li>
      ))}
    </ListTag>
  );
};

List.displayName = "List";
