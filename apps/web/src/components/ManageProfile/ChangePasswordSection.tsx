"use client";

import { useId } from "react";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import type { ManageProfilePassword } from "@/components/ManageProfile/ManageProfile.types";
import { Input } from "@/components/ui/input/input";

type ChangePasswordSectionProps = Readonly<{
  password: ManageProfilePassword;
}>;

export const ChangePasswordSection = ({
  password,
}: ChangePasswordSectionProps) => {
  const { t } = useT("manage-profile");
  const headingId = useId();

  return (
    <div
      className="col-span-12 flex w-full flex-col gap-6"
      aria-labelledby={headingId}
    >
      <div className="flex flex-col gap-2">
        <h3 className="heading-xs-regular leading-6!" id={headingId}>
          {t("password.title")}
        </h3>
        <p className="body-sm-regular text-text-base-secondary">
          {t("password.description")}
        </p>
      </div>

      <div className="flex w-full flex-col gap-4">
        <Input
          autoComplete="current-password"
          label={t("password.currentPassword")}
          onChange={(event) => {
            password.onCurrentPasswordChange(event.target.value);
          }}
          placeholder={t("password.passwordPlaceholder")}
          showAppendIcon={false}
          showClearButton={false}
          type="password"
          value={password.currentPassword}
        />
        <Input
          autoComplete="new-password"
          description={t("password.passwordHelper")}
          label={t("password.newPassword")}
          onChange={(event) => {
            password.onNewPasswordChange(event.target.value);
          }}
          placeholder={t("password.passwordPlaceholder")}
          showAppendIcon={false}
          showClearButton={false}
          type="password"
          value={password.newPassword}
        />
        <Input
          autoComplete="new-password"
          label={t("password.confirmNewPassword")}
          onChange={(event) => {
            password.onConfirmNewPasswordChange(event.target.value);
          }}
          placeholder={t("password.confirmPasswordPlaceholder")}
          showAppendIcon={false}
          showClearButton={false}
          type="password"
          value={password.confirmNewPassword}
        />
      </div>

      <Button
        className="py-2"
        onClick={password.onUpdate}
        size="md"
        type="button"
        variant="primary"
      >
        {t("password.updatePassword")}
      </Button>
    </div>
  );
};

// eslint-disable-next-line sonarjs/no-hardcoded-passwords -- component displayName, not a credential
ChangePasswordSection.displayName = "ChangePasswordSection";
