"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { PlanMetadataField } from "@/components/ManageSubscription/PlanMetadataField";
import { cardClassName } from "@/components/ManageSubscription/manage-subscription-styles";
import type { ManageSubscriptionProps } from "@/components/ManageSubscription/ManageSubscription.types";
import { Input } from "@/components/ui/input/input";
import { ScrollArea } from "@/components/ui/scroll-area/scroll-area";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

type ManageGroupCardProps = Readonly<{
  group: ManageSubscriptionProps["group"];
}>;

export const ManageGroupCard = ({ group }: ManageGroupCardProps) => {
  const { t } = useT("manage-subscription");
  const [searchQuery, setSearchQuery] = useState("");
  const normalizedSearchQuery = searchQuery.trim().toLowerCase();
  const filteredMembers =
    normalizedSearchQuery === ""
      ? group.members
      : group.members.filter((member) =>
          member.email.toLowerCase().includes(normalizedSearchQuery),
        );

  return (
    <div className={cn(cardClassName, "col-span-12 gap-0 p-5 md:p-6")}>
      <div className="flex w-full flex-col gap-6 md:flex-row md:items-start md:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <h3 className="label-lg-medium">{t("group.title")}</h3>

          <div className="flex flex-col gap-4">
            <div className="flex w-full items-start gap-9">
              <PlanMetadataField
                className="min-w-0 flex-1"
                label={t("group.groupSeats")}
                value={String(group.groupSeats)}
              />
              <PlanMetadataField
                className="min-w-0 flex-1"
                label={t("group.currentSeats")}
                value={String(group.currentSeats)}
              />
              <Button
                asChild
                className="hidden shrink-0 md:inline-flex"
                size="md"
                variant="tertiary"
              >
                <Link href={group.purchaseSeatsHref}>
                  {t("group.purchaseMoreSeats")}
                </Link>
              </Button>
            </div>
            <Button
              asChild
              className="w-fit md:hidden"
              size="md"
              variant="tertiary"
            >
              <Link href={group.purchaseSeatsHref}>
                {t("group.purchaseMoreSeats")}
              </Link>
            </Button>
          </div>

          <Separator decorative />

          <div className="flex flex-col gap-4">
            <Input
              label={t("group.emailAddress")}
              onChange={(event) => {
                group.onInviteChange(event.target.value);
              }}
              placeholder={t("group.emailPlaceholder")}
              showAppendIcon={false}
              showClearButton={false}
              value={group.inviteValue}
            />
            <Button
              className="w-full"
              onClick={group.onAddUser}
              size="lg"
              variant="secondary"
            >
              {t("group.addNewUser")}
            </Button>
          </div>

          <Separator className="md:hidden" decorative />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Input
            aria-label={t("members.searchPlaceholder")}
            onChange={(event) => {
              setSearchQuery(event.target.value);
            }}
            placeholder={t("members.searchPlaceholder")}
            showClearButton={false}
            value={searchQuery}
          />
          <div className="border-border-base-primary flex max-h-56 overflow-hidden rounded-sm border md:max-h-63.5">
            <ScrollArea className="min-h-0 flex-1" type="auto">
              <div className="flex flex-col">
                {filteredMembers.map((member, index) => (
                  <Fragment key={member.id}>
                    {index > 0 ? <Separator decorative /> : null}
                    <div className="flex items-center justify-between gap-4 px-4 py-2">
                      <p className="label-md-regular text-text-base-secondary min-w-0 truncate">
                        {member.email}
                      </p>
                      {member.role === "admin" ? (
                        <span className="body-sm-regular text-text-base-secondary shrink-0">
                          {t("members.admin")}
                        </span>
                      ) : (
                        <Button
                          className="text-text-base-destructive shrink-0"
                          onClick={() => {
                            group.onRemoveMember(member.id);
                          }}
                          size="md"
                          variant="tertiary"
                        >
                          {t("members.remove")}
                        </Button>
                      )}
                    </div>
                  </Fragment>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </div>
  );
};

ManageGroupCard.displayName = "ManageGroupCard";
