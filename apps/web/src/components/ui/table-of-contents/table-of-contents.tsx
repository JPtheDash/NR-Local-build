import {
  TableOfContentsCollapsible,
  TableOfContentsCollapsibleContent,
  TableOfContentsCollapsibleTrigger,
} from "@/components/ui/table-of-contents/table-of-contents-collapsible";
import { TableOfContentsList } from "@/components/ui/table-of-contents/table-of-contents-list";
import type { TableOfContentsLink } from "@/components/ui/table-of-contents/table-of-contents-types";
import { cn } from "@/lib/cn";

export type { TableOfContentsLink } from "@/components/ui/table-of-contents/table-of-contents-types";

export type TableOfContentsProps = Readonly<{
  heading: string;
  items: readonly TableOfContentsLink[];
  // False when the entries name sections that aren't on the page, so they read
  // as an outline instead of links to anchors that would go nowhere.
  linked?: boolean;
  ariaLabel?: string;
  defaultOpen?: boolean;
  className?: string;
}>;

export const TableOfContents = ({
  heading,
  items,
  linked = true,
  ariaLabel,
  defaultOpen = true,
  className,
}: TableOfContentsProps) => {
  if (items.length === 0) {
    return null;
  }

  const card = (
    <TableOfContentsCollapsible
      className="bg-bg-card-default rounded-base flex flex-col gap-6 px-5 py-6 lg:py-10"
      defaultOpen={defaultOpen}
    >
      <TableOfContentsCollapsibleTrigger>
        {heading}
      </TableOfContentsCollapsibleTrigger>
      <TableOfContentsCollapsibleContent>
        <TableOfContentsList items={items} linked={linked} />
      </TableOfContentsCollapsibleContent>
    </TableOfContentsCollapsible>
  );

  // Only a list that navigates earns the nav landmark.
  if (!linked) {
    return <div className={cn(className)}>{card}</div>;
  }

  return (
    <nav aria-label={ariaLabel ?? heading} className={cn(className)}>
      {card}
    </nav>
  );
};

TableOfContents.displayName = "TableOfContents";
