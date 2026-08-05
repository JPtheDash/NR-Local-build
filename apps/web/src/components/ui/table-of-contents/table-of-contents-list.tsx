import type { TableOfContentsLink } from "@/components/ui/table-of-contents/table-of-contents-types";
import { cn } from "@/lib/cn";

export type TableOfContentsListProps = Readonly<{
  items: readonly TableOfContentsLink[];
  // False when the entries name sections that aren't on the page, so they read
  // as an outline instead of links to anchors that would go nowhere.
  linked?: boolean;
  className?: string;
}>;

export const TableOfContentsList = ({
  items,
  linked = true,
  className,
}: TableOfContentsListProps) => (
  <ul className={cn("body-sm-regular flex flex-col gap-4", className)}>
    {items.map((item) => (
      <li key={item.href}>
        {linked ? (
          <a
            className={cn(
              "text-text-navigation-base-default hover:text-text-navigation-base-hover",
              "hover:border-border-navigation-hover",
              "focus-ring inline-block border-b border-solid border-transparent py-0.5",
            )}
            href={item.href}
          >
            {item.label}
          </a>
        ) : (
          <span className="text-text-navigation-base-default inline-block border-b border-solid border-transparent py-0.5">
            {item.label}
          </span>
        )}
        {item.type === "section" && item.items.length > 0 && (
          <div className="border-border-base-primary mt-4 border-l pl-5">
            <TableOfContentsList items={item.items} linked={linked} />
          </div>
        )}
      </li>
    ))}
  </ul>
);

TableOfContentsList.displayName = "TableOfContentsList";
