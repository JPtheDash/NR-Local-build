"use client";

import {
  Root as Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@radix-ui/react-collapsible";
import { useT } from "next-i18next/client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { useAccount } from "@/components/AccountProvider/use-account";
import { Avatar } from "@/components/Avatar/Avatar";
import { Badge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { MenuCloseIcon } from "@/components/icons/menu-close";
import { ThreeDotsIcon } from "@/components/icons/3-dots";
import { Separator } from "@/components/ui/separator/separator";
import { ACCOUNT_MENU_ITEMS, LOGOUT_HREF } from "@/lib/account/account-hrefs";
import type {
  AccountMenuItem,
  AccountMenuItemId,
} from "@/lib/account/account-hrefs";
import { cn } from "@/lib/cn";

export type AccountMenuProps = Readonly<{
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  className?: string;
}>;

function formatMemberSince(memberSince: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(memberSince);
}

function findActiveMenuItemId(
  pathname: string,
  items: readonly AccountMenuItem[],
): AccountMenuItemId | undefined {
  const matchingItems = items.filter(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  return matchingItems.toSorted((a, b) => b.href.length - a.href.length)[0]?.id;
}

function resolveExpandedState(
  expanded: boolean | undefined,
  uncontrolledExpanded: boolean,
): boolean {
  if (expanded !== undefined) {
    return expanded;
  }

  return uncontrolledExpanded;
}

export const AccountMenu = ({
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  className,
}: AccountMenuProps) => {
  const { t } = useT("account-menu");
  const pathname = usePathname();
  const activeMenuItemId = findActiveMenuItemId(pathname, ACCOUNT_MENU_ITEMS);
  const { firstName, lastName, subscription } = useAccount();
  const [uncontrolledExpanded, setUncontrolledExpanded] =
    useState(defaultExpanded);
  const isExpanded = resolveExpandedState(expanded, uncontrolledExpanded);
  const displayName = `${firstName} ${lastName}`.trim();
  const memberSince = subscription?.startDate ?? undefined;
  // TODO(NR-491): no short plan-type label exists yet, so the full plan name is used as the subscription badge.
  const subscriptionLabel = subscription?.planName;
  const memberSinceLabel =
    memberSince == null
      ? null
      : t("memberSince", { date: formatMemberSince(memberSince) });

  const setExpanded = (next: boolean) => {
    if (expanded === undefined) {
      setUncontrolledExpanded(next);
    }
    onExpandedChange?.(next);
  };

  return (
    <Collapsible
      className={cn("rounded-base flex w-full flex-col gap-6", className)}
      open={isExpanded}
      onOpenChange={setExpanded}
    >
      <div className="flex w-full items-start gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-3 md:gap-4">
          <div className="flex w-full items-start gap-2">
            <Avatar
              className="size-10 shrink-0 md:size-12"
              firstName={firstName}
              lastName={lastName}
              size="md"
            />
            <p className="heading-xs-regular md:heading-md-regular min-w-0 wrap-break-word">
              {displayName}
            </p>
          </div>
          {subscriptionLabel != null && memberSinceLabel != null ? (
            <div className="flex flex-wrap items-center gap-2">
              <Badge label={subscriptionLabel} size="sm" variant="outline" />
              <p className="body-sm-regular text-text-base-secondary whitespace-nowrap">
                {memberSinceLabel}
              </p>
            </div>
          ) : null}
        </div>
        <CollapsibleTrigger asChild>
          <Button
            className="border-none md:hidden"
            icon={isExpanded ? <MenuCloseIcon /> : <ThreeDotsIcon />}
            size="sm"
            srText={isExpanded ? t("closeMenuAria") : t("openMenuAria")}
            type="button"
            variant="icon-secondary"
          />
        </CollapsibleTrigger>
      </div>

      <Separator color="light" />

      <CollapsibleContent
        className="hidden w-full flex-col gap-4 data-[state=open]:flex md:flex"
        forceMount
      >
        <nav aria-label={t("menuAria")}>
          <ul className="flex flex-col gap-4 leading-none">
            {ACCOUNT_MENU_ITEMS.map((item) => {
              const isActive = item.id === activeMenuItemId;

              return (
                <li key={item.id}>
                  <Button
                    asChild
                    size="md"
                    variant="tertiary"
                    className={cn(
                      !isActive && "not-hover:border-b-transparent",
                    )}
                  >
                    <Link
                      aria-current={isActive ? "page" : undefined}
                      href={item.href}
                    >
                      {t(item.labelKey)}
                    </Link>
                  </Button>
                </li>
              );
            })}
          </ul>
        </nav>
        <Button asChild className="w-fit" size="sm" variant="secondary">
          <Link href={LOGOUT_HREF}>{t("logOut")}</Link>
        </Button>
      </CollapsibleContent>
    </Collapsible>
  );
};

AccountMenu.displayName = "AccountMenu";
