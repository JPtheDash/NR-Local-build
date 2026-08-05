"use client";

import { useId, useRef } from "react";
import type { ChangeEvent } from "react";
import { useT } from "next-i18next/client";

import { Avatar } from "@/components/Avatar/Avatar";
import { Button } from "@/components/Button/Button";
import type { ManageProfilePersonal } from "@/components/ManageProfile/ManageProfile.types";
import { Input } from "@/components/ui/input/input";

type PersonalInformationSectionProps = Readonly<{
  personal: ManageProfilePersonal;
}>;

export const PersonalInformationSection = ({
  personal,
}: PersonalInformationSectionProps) => {
  const { t } = useT("manage-profile");
  const headingId = useId();
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file != null) {
      personal.onUploadPhoto(file);
    }
    event.target.value = "";
  };

  return (
    <div
      className="col-span-12 flex w-full flex-col gap-6"
      aria-labelledby={headingId}
    >
      <div className="flex flex-col gap-2">
        <h3 className="heading-xs-regular leading-6!" id={headingId}>
          {t("personal.title")}
        </h3>
        <p className="body-sm-regular text-text-base-secondary">
          {t("personal.description")}
        </p>
      </div>

      <div className="flex flex-col items-center gap-6 md:flex-row md:items-start md:gap-9">
        <div className="flex w-full flex-col items-center gap-2.5 md:w-40">
          <Avatar
            className="size-20 md:size-[calc(var(--spacing-6)*5)]"
            firstName={personal.firstName}
            lastName={personal.lastName}
            size="lg"
            sizes="120px"
            src={personal.photo.length > 0 ? personal.photo : undefined}
          />
          <p className="label-sm-regular text-text-base-secondary">
            {t("personal.jpgOrPng")}
          </p>
          <p className="label-sm-regular text-text-base-secondary">
            {t("personal.maxFileSize")}
          </p>
          <input
            accept="image/jpeg,image/png"
            className="sr-only"
            id={fileInputId}
            onChange={handleFileChange}
            ref={fileInputRef}
            type="file"
          />
          <Button
            aria-controls={fileInputId}
            size="sm"
            type="button"
            variant="secondary"
            onClick={() => {
              fileInputRef.current?.click();
            }}
          >
            {t("personal.uploadPhoto")}
          </Button>
        </div>

        <div className="flex w-full min-w-0 flex-1 flex-col gap-6">
          <div className="grid grid-cols-2 gap-4 md:gap-6">
            <Input
              label={t("personal.firstName")}
              onChange={(event) => {
                personal.onFirstNameChange(event.target.value);
              }}
              showAppendIcon={false}
              showClearButton={false}
              value={personal.firstName}
            />
            <Input
              label={t("personal.lastName")}
              onChange={(event) => {
                personal.onLastNameChange(event.target.value);
              }}
              showAppendIcon={false}
              showClearButton={false}
              value={personal.lastName}
            />
          </div>

          <Input
            description={t("personal.emailHelper")}
            label={t("personal.email")}
            onChange={(event) => {
              personal.onEmailChange(event.target.value);
            }}
            showAppendIcon={false}
            showClearButton={false}
            type="email"
            value={personal.email}
          />

          <Input
            description={t("personal.communityHandleHelper")}
            label={t("personal.communityHandle")}
            onChange={(event) => {
              personal.onCommunityHandleChange(event.target.value);
            }}
            showAppendIcon={false}
            showClearButton={false}
            value={personal.communityHandle}
          />

          <Button
            className="py-2"
            onClick={personal.onSave}
            size="md"
            type="button"
            variant="primary"
          >
            {t("personal.saveChanges")}
          </Button>
        </div>
      </div>
    </div>
  );
};

PersonalInformationSection.displayName = "PersonalInformationSection";
