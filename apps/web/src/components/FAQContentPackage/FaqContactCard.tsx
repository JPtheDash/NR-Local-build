import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { MailIcon } from "@/components/icons/mail";
import { PhoneIcon } from "@/components/icons/phone";
import type { FAQContact } from "@/components/FAQContentPackage/faq-content-package-types";
import { cn } from "@/lib/cn";

export type FaqContactCardProps = Readonly<{
  contact: FAQContact;
  className?: string;
}>;

export const FaqContactCard = ({ contact, className }: FaqContactCardProps) => {
  const { t } = useT("faq-content-package");
  const { heading, email, phone, helpCenter } = contact;

  return (
    <div
      className={cn(
        "bg-bg-banner-default rounded-base flex flex-col gap-6 p-6",
        className,
      )}
    >
      <div className="flex flex-col gap-4">
        <h3 className="heading-xs-regular text-text-base-primary themelight">
          {heading}
        </h3>
        {(email || phone) && (
          <div className="flex flex-col gap-2">
            {email && (
              <p className="body-xs-regular text-text-base-secondary flex items-center gap-2">
                <MailIcon className="text-text-icon-primary size-4 shrink-0" />
                {t("emailLabel", { address: email })}
              </p>
            )}
            {phone && (
              <p className="body-xs-regular text-text-base-secondary flex items-center gap-2">
                <PhoneIcon className="text-text-icon-primary size-4 shrink-0" />
                {phone}
              </p>
            )}
          </div>
        )}
      </div>
      {helpCenter && (
        <Button asChild variant="primary" size="md">
          <a href={helpCenter.href}>{helpCenter.label}</a>
        </Button>
      )}
    </div>
  );
};

FaqContactCard.displayName = "FaqContactCard";
