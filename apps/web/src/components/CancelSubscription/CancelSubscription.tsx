"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { useT } from "next-i18next/client";

import { Badge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { CloseIcon } from "@/components/icons/close";
import {
  RadioGroup,
  RadioGroupOption,
} from "@/components/ui/radio-group/radio-group";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

export type CancelReasonOption = Readonly<{
  value: string;
  label: string;
}>;

export type RetentionOffer = Readonly<{
  id: string;
  eyebrow: string;
  headline: string;
  originalPrice?: string;
  badge?: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  ctaVariant: "promotional" | "secondary";
}>;

export type CancelSubscriptionProps = Readonly<{
  reasons: readonly CancelReasonOption[];
  selectedReason?: string;
  onReasonChange?: (value: string) => void;
  retentionOffers: readonly RetentionOffer[];
  lossOfAccessItems: readonly string[];
  continueCancelHref: string;
  keepSubscriptionHref: string;
  className?: string;
}>;

type RetentionOfferCardProps = Readonly<{
  offer: RetentionOffer;
}>;

const RetentionOfferCard = ({ offer }: RetentionOfferCardProps) => (
  <div className="border-border-base-primary bg-bg-base-primary rounded-base flex size-full flex-col gap-4 border-[length:var(--border-width-thin)] border-solid px-6 pt-4 pb-6">
    <div className="flex w-full flex-col gap-2">
      <p className="label-sm-all-caps-regular">{offer.eyebrow}</p>
      <Separator decorative />
    </div>
    <div className="flex w-full flex-col gap-3">
      <div className="flex min-h-10 w-full flex-wrap content-center items-center gap-2">
        <span className="heading-md-regular whitespace-nowrap">
          {offer.headline}
        </span>
        {offer.originalPrice != null && (
          <span className="heading-xs-regular text-text-base-secondary whitespace-nowrap line-through">
            {offer.originalPrice}
          </span>
        )}
        {offer.badge != null && (
          <Badge label={offer.badge} size="sm" variant="default" />
        )}
      </div>
      <p className="body-sm-regular text-text-base-secondary">
        {offer.description}
      </p>
    </div>
    <Button
      asChild
      className="mt-auto"
      fullWidth
      size="md"
      variant={offer.ctaVariant}
    >
      <Link href={offer.ctaHref}>{offer.ctaLabel}</Link>
    </Button>
  </div>
);

RetentionOfferCard.displayName = "RetentionOfferCard";

type LossOfAccessListProps = Readonly<{
  items: readonly string[];
}>;

const LossOfAccessList = ({ items }: LossOfAccessListProps) => (
  <ul
    className="col-span-12 grid list-none grid-cols-subgrid gap-y-3 pl-0"
    role="list"
  >
    {items.map((item, index) => (
      <li
        // eslint-disable-next-line @eslint-react/no-array-index-key -- loss items can repeat; index is the stable identity
        key={index}
        className="col-span-12 flex items-start gap-1 md:col-span-6"
      >
        <CloseIcon
          aria-hidden="true"
          className="text-text-base-destructive size-4 shrink-0"
        />
        <span className="body-xs-regular text-text-base-secondary">{item}</span>
      </li>
    ))}
  </ul>
);

LossOfAccessList.displayName = "LossOfAccessList";

export const CancelSubscription = ({
  reasons,
  selectedReason,
  onReasonChange,
  retentionOffers,
  lossOfAccessItems,
  continueCancelHref,
  keepSubscriptionHref,
  className,
}: CancelSubscriptionProps) => {
  const { t } = useT("cancel-subscription");
  const headingId = useId();
  const surveyHeadingId = useId();
  const [internalReason, setInternalReason] = useState<string | undefined>();
  const reason = selectedReason ?? internalReason;
  const canContinue = reason != null && reason.length > 0;

  const handleReasonChange = (value: string) => {
    if (selectedReason === undefined) {
      setInternalReason(value);
    }
    onReasonChange?.(value);
  };

  return (
    <section
      aria-labelledby={headingId}
      className={cn("grid-standard gap-y-6", className)}
    >
      <h2 className="heading-md-regular col-span-12" id={headingId}>
        {t("heading")}
      </h2>

      <div className="border-border-base-primary rounded-base col-span-12 grid grid-cols-subgrid gap-y-6 border-[length:var(--border-width-thin)] border-solid p-5 md:p-6">
        <div className="col-span-12 flex flex-col gap-2">
          <h3 className="heading-xs-regular" id={surveyHeadingId}>
            {t("surveyHeading")}
          </h3>
          <p className="body-sm-regular text-text-base-secondary">
            {t("surveyDescription")}
          </p>
        </div>

        <RadioGroup
          aria-labelledby={surveyHeadingId}
          className="col-span-12 grid grid-cols-subgrid gap-y-2"
          onValueChange={handleReasonChange}
          value={reason ?? ""}
        >
          {reasons.map((option) => (
            <RadioGroupOption
              className="col-span-12 md:col-span-6"
              key={option.value}
              label={option.label}
              value={option.value}
            />
          ))}
        </RadioGroup>
      </div>

      {retentionOffers.map((offer) => (
        <div className="col-span-12 md:col-span-4" key={offer.id}>
          <RetentionOfferCard offer={offer} />
        </div>
      ))}

      {lossOfAccessItems.length > 0 ? (
        <div className="bg-bg-card-default col-span-12 grid grid-cols-subgrid gap-y-4 rounded-sm p-6">
          <h3 className="heading-xs-regular col-span-12">
            {t("lossOfAccessHeading")}
          </h3>
          <LossOfAccessList items={lossOfAccessItems} />
        </div>
      ) : null}

      <div className="col-span-12 flex flex-col-reverse items-center gap-2.5 md:flex-row md:items-start md:justify-between">
        {canContinue ? (
          <Button asChild size="md" variant="tertiary">
            <Link href={continueCancelHref}>{t("continueToCancel")}</Link>
          </Button>
        ) : (
          <Button disabled size="md" type="button" variant="tertiary">
            {t("continueToCancel")}
          </Button>
        )}
        <Button
          asChild
          className="w-full md:w-auto"
          size="md"
          variant="secondary"
        >
          <Link href={keepSubscriptionHref}>{t("keepSubscription")}</Link>
        </Button>
      </div>
    </section>
  );
};

CancelSubscription.displayName = "CancelSubscription";
