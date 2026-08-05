import type { ListingHeaderNavItem } from "@/components/ListingHeader/listing-header-types";
import { cn } from "@/lib/cn";

export type ListingHeaderNavProps = Readonly<{
  label: string;
  items: ListingHeaderNavItem[];
  className?: string;
}>;

export const ListingHeaderNav = ({
  label,
  items,
  className,
}: ListingHeaderNavProps) => (
  <nav
    aria-label={label}
    className={cn(
      "w-full scrollbar-none overflow-x-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
      className,
    )}
  >
    <ul
      className="body-sm-regular m-0 flex list-none items-center gap-6 p-0"
      role="list"
    >
      {items.map((item) => (
        <li key={item.href}>
          <a
            aria-current={item.isCurrent ? "page" : undefined}
            className={cn(
              "block pb-0.5 whitespace-nowrap",
              item.isCurrent
                ? "border-border-navigation-selected text-text-navigation-base-selected border-b"
                : "text-text-navigation-base-default hover:underline",
            )}
            href={item.href}
          >
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  </nav>
);

ListingHeaderNav.displayName = "ListingHeaderNav";
