"use client";

import type { ComponentProps } from "react";

import {
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationRoot,
} from "@/components/ui/pagination/pagination-components";
import { buildPaginationItems } from "@/components/ui/pagination/pagination-window";

type PaginationRootProps = Omit<
  ComponentProps<typeof PaginationRoot>,
  "children"
>;

type PaginationBaseProps = PaginationRootProps & {
  currentPage: number;
  siblingCount?: number;
  totalPages: number;
};

export type PaginationProps = PaginationBaseProps &
  (
    | { getPageHref: (page: number) => string; onPageChange?: never }
    | { getPageHref?: never; onPageChange: (page: number) => void }
  );

export const Pagination = (props: PaginationProps) => {
  const {
    className,
    currentPage,
    getPageHref,
    onPageChange,
    siblingCount = 2,
    totalPages,
    ...navProps
  } = props;

  if (onPageChange && getPageHref) {
    throw new Error(
      "Pagination accepts either onPageChange or getPageHref, not both.",
    );
  }

  if (!onPageChange && !getPageHref) {
    throw new Error("Pagination requires either onPageChange or getPageHref.");
  }

  const items = buildPaginationItems(currentPage, totalPages, siblingCount);

  if (onPageChange) {
    return (
      <PaginationRoot className={className} {...navProps}>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              disabled={currentPage === 1}
              onClick={() => {
                onPageChange(currentPage - 1);
              }}
            />
          </PaginationItem>
          {items.map((item, index) => {
            const key =
              item === "ellipsis"
                ? `ellipsis-${String(index)}`
                : `page-${String(item)}`;

            if (item === "ellipsis") {
              return (
                <PaginationItem key={key}>
                  <PaginationEllipsis />
                </PaginationItem>
              );
            }

            return (
              <PaginationItem key={key}>
                <PaginationLink
                  isActive={item === currentPage}
                  onClick={() => {
                    onPageChange(item);
                  }}
                >
                  {item}
                </PaginationLink>
              </PaginationItem>
            );
          })}
          <PaginationItem>
            <PaginationNext
              disabled={currentPage === totalPages}
              onClick={() => {
                onPageChange(currentPage + 1);
              }}
            />
          </PaginationItem>
        </PaginationContent>
      </PaginationRoot>
    );
  }

  return (
    <PaginationRoot className={className} {...navProps}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            disabled={currentPage === 1}
            href={getPageHref(Math.max(1, currentPage - 1))}
          />
        </PaginationItem>
        {items.map((item, index) => {
          const key =
            item === "ellipsis"
              ? `ellipsis-${String(index)}`
              : `page-${String(item)}`;

          if (item === "ellipsis") {
            return (
              <PaginationItem key={key}>
                <PaginationEllipsis />
              </PaginationItem>
            );
          }

          return (
            <PaginationItem key={key}>
              <PaginationLink
                href={getPageHref(item)}
                isActive={item === currentPage}
              >
                {item}
              </PaginationLink>
            </PaginationItem>
          );
        })}
        <PaginationItem>
          <PaginationNext
            disabled={currentPage === totalPages}
            href={getPageHref(Math.min(totalPages, currentPage + 1))}
          />
        </PaginationItem>
      </PaginationContent>
    </PaginationRoot>
  );
};
