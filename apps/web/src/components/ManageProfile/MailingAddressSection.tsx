"use client";

import { useId, useState } from "react";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { PinIcon } from "@/components/icons/pin";
import type { ManageProfileMailing } from "@/components/ManageProfile/ManageProfile.types";
import { US_STATES } from "@/lib/us-states";
import { Dropdown } from "@/components/ui/dropdown/dropdown";
import { Input } from "@/components/ui/input/input";

type MailingAddressSectionProps = Readonly<{
  mailing: ManageProfileMailing;
}>;

export const MailingAddressSection = ({
  mailing,
}: MailingAddressSectionProps) => {
  const { t } = useT("manage-profile");
  const headingId = useId();
  const stateId = useId();
  const [showCompany, setShowCompany] = useState(mailing.company.length > 0);
  const [showAddressLine2, setShowAddressLine2] = useState(
    mailing.addressLine2.length > 0,
  );

  return (
    <div
      className="col-span-12 flex w-full flex-col gap-6"
      aria-labelledby={headingId}
    >
      <div className="flex flex-col gap-2">
        <h3 className="heading-xs-regular leading-6!" id={headingId}>
          {t("mailing.title")}
        </h3>
        <p className="body-sm-regular text-text-base-secondary">
          {t("mailing.description")}
        </p>
      </div>

      <div className="flex w-full flex-col gap-6">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              autoComplete="given-name"
              label={t("mailing.firstName")}
              onChange={(event) => {
                mailing.onFirstNameChange(event.target.value);
              }}
              placeholder={t("mailing.firstNamePlaceholder")}
              showAppendIcon={false}
              showClearButton={false}
              value={mailing.firstName}
            />
            <Input
              autoComplete="family-name"
              label={t("mailing.lastName")}
              onChange={(event) => {
                mailing.onLastNameChange(event.target.value);
              }}
              placeholder={t("mailing.lastNamePlaceholder")}
              showAppendIcon={false}
              showClearButton={false}
              value={mailing.lastName}
            />
          </div>

          {showCompany ? (
            <Input
              autoComplete="organization"
              label={t("mailing.company")}
              onChange={(event) => {
                mailing.onCompanyChange(event.target.value);
              }}
              placeholder={t("mailing.companyPlaceholder")}
              showAppendIcon={false}
              showClearButton={false}
              value={mailing.company}
            />
          ) : (
            <Button
              size="sm"
              type="button"
              variant="tertiary"
              onClick={() => {
                setShowCompany(true);
              }}
            >
              {t("mailing.addCompany")}
            </Button>
          )}

          <Input
            appendIcon={<PinIcon />}
            autoComplete="address-line1"
            label={t("mailing.addressLine1")}
            onChange={(event) => {
              mailing.onAddressLine1Change(event.target.value);
            }}
            placeholder={t("mailing.addressLine1Placeholder")}
            showAppendIcon={mailing.addressLine1.length === 0}
            showClearButton={false}
            value={mailing.addressLine1}
          />

          {showAddressLine2 ? (
            <Input
              autoComplete="address-line2"
              label={t("mailing.addressLine2")}
              onChange={(event) => {
                mailing.onAddressLine2Change(event.target.value);
              }}
              placeholder={t("mailing.addressLine2Placeholder")}
              showAppendIcon={false}
              showClearButton={false}
              value={mailing.addressLine2}
            />
          ) : (
            <Button
              size="sm"
              type="button"
              variant="tertiary"
              onClick={() => {
                setShowAddressLine2(true);
              }}
            >
              {t("mailing.addAddressLine2")}
            </Button>
          )}

          <div className="flex flex-col gap-4 md:flex-row">
            <Input
              autoComplete="address-level2"
              className="min-w-0 flex-1"
              label={t("mailing.city")}
              onChange={(event) => {
                mailing.onCityChange(event.target.value);
              }}
              placeholder={t("mailing.cityPlaceholder")}
              showAppendIcon={false}
              showClearButton={false}
              value={mailing.city}
            />

            <div className="flex w-full flex-col gap-2 md:w-38 md:shrink-0">
              <label className="label-md-regular" htmlFor={stateId}>
                {t("mailing.state")}
              </label>
              <Dropdown
                id={stateId}
                label={t("mailing.state")}
                onValueChange={mailing.onStateChange}
                options={US_STATES}
                placeholder={t("mailing.statePlaceholder")}
                value={mailing.state}
              />
            </div>

            <Input
              autoComplete="postal-code"
              className="min-w-0 flex-1 md:max-w-80"
              inputMode="numeric"
              label={t("mailing.zipCode")}
              onChange={(event) => {
                mailing.onZipCodeChange(event.target.value);
              }}
              placeholder={t("mailing.zipCodePlaceholder")}
              showAppendIcon={false}
              showClearButton={false}
              value={mailing.zipCode}
            />
          </div>
        </div>

        <Button
          className="py-2"
          onClick={mailing.onSave}
          size="md"
          type="button"
          variant="primary"
        >
          {t("mailing.saveChanges")}
        </Button>
      </div>
    </div>
  );
};

MailingAddressSection.displayName = "MailingAddressSection";
