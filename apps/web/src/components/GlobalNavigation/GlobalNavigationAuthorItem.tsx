"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Avatar } from "@/components/Avatar/Avatar";
import type { NavAuthor } from "@/components/GlobalNavigation/GlobalNavigation.types";
import { isCurrentNavigationPath } from "@/components/GlobalNavigation/global-navigation-utils";
import { cn } from "@/lib/cn";

type GlobalNavigationAuthorItemProps = Readonly<{
  author: NavAuthor;
}>;

export function GlobalNavigationAuthorItem({
  author,
}: GlobalNavigationAuthorItemProps) {
  const pathname = usePathname();
  const isSelected = isCurrentNavigationPath(author.href, pathname);

  return (
    <Link
      aria-current={isSelected ? "page" : undefined}
      className="group focus-ring inline-flex items-center gap-2"
      href={author.href}
    >
      <span aria-hidden="true">
        <Avatar
          alt=""
          className="size-8 shrink-0"
          firstName={author.firstName}
          image={author.image}
          lastName={author.lastName}
          size="md"
          src={author.imageUrl}
        />
      </span>
      <span
        className={cn(
          "body-sm-regular border-b border-solid py-0.5 whitespace-nowrap",
          "text-text-navigation-base-default",
          isSelected
            ? "border-border-navigation-selected"
            : "border-border-navigation-default group-hover:border-border-navigation-hover",
        )}
      >
        {author.name}
      </span>
    </Link>
  );
}
