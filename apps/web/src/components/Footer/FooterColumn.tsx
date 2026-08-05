import Link from "next/link";

import { Button } from "@/components/Button/Button";
import type {
  FooterColumnContent,
  FooterLink,
} from "@/components/Footer/Footer.types";
import { FooterColumnDisclosure } from "@/components/Footer/FooterColumnDisclosure";
import { FooterColumnLink } from "@/components/Footer/FooterColumnLink";
import { cn } from "@/lib/cn";
import { getExternalLinkProps } from "@/lib/link/external-link";

export type FooterColumnProps = Readonly<{
  column: FooterColumnContent;
}>;

/** The Series column: wordmark images ruled off from each other, top and bottom. */
const isWordmarkList = (links: FooterLink[]): boolean =>
  links.length > 0 && links.every((link) => link.image != null);

const FooterColumnBody = ({ column }: FooterColumnProps) => {
  const wordmarks = isWordmarkList(column.links);

  return (
    <div className="flex flex-col gap-6">
      {column.links.length > 0 && (
        <ul
          className={cn(
            "flex list-none flex-col",
            wordmarks
              ? "border-border-separator-default border-t border-solid"
              : "gap-3",
          )}
          role="list"
        >
          {column.links.map((link) => (
            <li
              className={cn(
                wordmarks &&
                  "border-border-separator-default border-b border-solid py-4",
              )}
              key={link.key}
            >
              <FooterColumnLink link={link} />
            </li>
          ))}
        </ul>
      )}
      {column.cta != null && (
        <Button asChild className="w-full" size={column.cta.size}>
          <Link
            href={column.cta.href}
            {...getExternalLinkProps(column.cta.href, column.cta.openInNewTab)}
          >
            {column.cta.label}
          </Link>
        </Button>
      )}
    </div>
  );
};

export const FooterColumn = ({ column }: FooterColumnProps) => {
  if (column.alwaysExpanded) {
    return (
      <div className="flex flex-col gap-6 py-4 md:py-0">
        <h2 className="heading-sm-medium text-left">{column.heading}</h2>
        <FooterColumnBody column={column} />
      </div>
    );
  }

  return (
    <FooterColumnDisclosure heading={column.heading}>
      <FooterColumnBody column={column} />
    </FooterColumnDisclosure>
  );
};
