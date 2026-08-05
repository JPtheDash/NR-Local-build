"use client";

import { useId } from "react";
import { useT } from "next-i18next/client";

import { ChangePasswordSection } from "@/components/ManageProfile/ChangePasswordSection";
import { MailingAddressSection } from "@/components/ManageProfile/MailingAddressSection";
import type { ManageProfileProps } from "@/components/ManageProfile/ManageProfile.types";
import { PersonalInformationSection } from "@/components/ManageProfile/PersonalInformationSection";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

export const ManageProfile = ({
  personal,
  mailing,
  password,
  className,
}: ManageProfileProps) => {
  const { t } = useT("manage-profile");
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={cn("grid-standard gap-y-6", className)}
    >
      <h2 className="heading-md-regular col-span-12" id={headingId}>
        {t("heading")}
      </h2>

      <div className="border-border-base-primary rounded-base col-span-12 grid grid-cols-subgrid gap-y-10 border-[length:var(--border-width-thin)] border-solid p-5 md:p-6">
        <PersonalInformationSection personal={personal} />
        <Separator className="col-span-12" decorative />
        <MailingAddressSection mailing={mailing} />
        <Separator className="col-span-12" decorative />
        <ChangePasswordSection password={password} />
      </div>
    </section>
  );
};

ManageProfile.displayName = "ManageProfile";
