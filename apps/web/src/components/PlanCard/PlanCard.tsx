"use client";

import type { ReactNode } from "react";
import { useT } from "next-i18next/client";

import { Badge } from "@/components/Badge/Badge";
import { CheckIcon } from "@/components/icons/check";
import { Image } from "@/components/Image/Image";
import { getPlanCardDetailsId } from "@/components/PlanCard/plan-card-details-id";
import { checkboxControlVariants } from "@/components/ui/checkbox/checkbox-variants";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

export type PlanCardVariant = "standard" | "marketing";

export type PlanCardData = Readonly<{
  id: string;
  name: string;
  benefits?: string[];
  couponCode?: string;
  requiresShipping?: boolean;
  alreadySubscribed?: boolean;
}>;

export type PlanCardMarketingImage = Readonly<{
  src: string;
  width: number;
  height: number;
}>;

export type MarketingPlanCardData = PlanCardData &
  Readonly<{
    image?: PlanCardMarketingImage;
    dueToday?: string;
    savingsLabel?: string;
    salesTaxNote?: string;
  }>;

type PlanCardStandardProps = Readonly<{
  variant?: "standard";
  plan: PlanCardData;
  selected?: boolean;
  pricingSlot: ReactNode;
  className?: string;
}>;

type PlanCardMarketingProps = Readonly<{
  variant: "marketing";
  plan: MarketingPlanCardData;
  selected?: boolean;
  pricingSlot: ReactNode;
  className?: string;
}>;

export type PlanCardProps = PlanCardStandardProps | PlanCardMarketingProps;

// Shared sub-components

const PlanCardBenefits = ({
  benefits,
  compact = false,
}: Readonly<{
  benefits: string[];
  compact?: boolean;
}>) => (
  <ul
    role="list"
    className={cn(
      "flex list-none flex-col items-start pl-0",
      compact ? "gap-2" : "gap-3",
    )}
  >
    {benefits.map((benefit) => (
      <li key={benefit} className="flex shrink-0 items-start gap-1">
        <CheckIcon className="text-text-icon-quaternary size-4 shrink-0" />
        <span className="body-xs-regular text-text-base-secondary">
          {benefit}
        </span>
      </li>
    ))}
  </ul>
);

const PlanCardHeader = ({
  name,
  selected,
  nameClassName,
  alreadySubscribed,
}: Readonly<{
  name: string;
  selected: boolean;
  nameClassName: string;
  alreadySubscribed: boolean;
}>) => (
  <div className="flex w-full flex-col gap-2">
    <div className="flex min-h-8 w-full items-center justify-between">
      <span className={cn(nameClassName, "text-text-base-primary themelight")}>
        {name}
      </span>
      {!alreadySubscribed && (
        <div className="flex shrink-0 items-center py-0.5">
          <span
            aria-hidden="true"
            className={cn(
              checkboxControlVariants({ variant: "circular" }),
              "pointer-events-none",
            )}
            data-state={selected ? "checked" : "unchecked"}
            data-testid="plan-card-indicator"
          >
            {selected ? <CheckIcon className="size-4" /> : null}
          </span>
        </div>
      )}
    </div>
    <Separator decorative />
  </div>
);

const PlanCardSubscribedLabel = () => {
  const { t } = useT("subscription");
  return (
    <div className="flex w-full">
      <span className="heading-md-regular text-text-base-primary themelight">
        {t("planCard.subscribed")}
      </span>
    </div>
  );
};

// Standard variant content

function PlanCardStandardContent({
  plan: { id, name, benefits, alreadySubscribed = false },
  selected,
  pricingSlot,
}: Readonly<{
  plan: PlanCardData;
  selected: boolean;
  pricingSlot: ReactNode;
}>) {
  return (
    <>
      <PlanCardHeader
        name={name}
        selected={selected}
        nameClassName="heading-xs-regular"
        alreadySubscribed={alreadySubscribed}
      />
      <div
        id={getPlanCardDetailsId(id)}
        className="flex w-full flex-col items-center gap-3"
      >
        {alreadySubscribed ? <PlanCardSubscribedLabel /> : pricingSlot}
        {benefits && benefits.length > 0 && (
          <PlanCardBenefits benefits={benefits} />
        )}
      </div>
    </>
  );
}

// Marketing variant content

const PlanCardMarketingDueToday = ({
  savingsLabel,
  dueToday,
}: Readonly<{
  savingsLabel?: string;
  dueToday?: string;
}>) => {
  const { t } = useT("subscription");
  return (
    <div className="flex w-full items-center justify-between">
      <span className="body-xs-regular text-text-base-secondary">
        {t("planCard.dueToday")}
      </span>
      <div className="flex items-center gap-3">
        {savingsLabel && (
          <Badge label={savingsLabel} size="sm" variant="default" />
        )}
        {dueToday && (
          <span className="heading-lg-regular text-text-base-primary themelight">
            {dueToday}
          </span>
        )}
      </div>
    </div>
  );
};

function PlanCardMarketingContent({
  plan: {
    id,
    name,
    image,
    benefits,
    dueToday,
    salesTaxNote,
    savingsLabel,
    alreadySubscribed = false,
  },
  selected,
  pricingSlot,
}: Readonly<{
  plan: MarketingPlanCardData;
  selected: boolean;
  pricingSlot: ReactNode;
}>) {
  const showDueToday = selected && dueToday != null;

  return (
    <>
      <PlanCardHeader
        name={name}
        selected={selected}
        nameClassName="heading-sm-regular"
        alreadySubscribed={alreadySubscribed}
      />
      {image && (
        <div
          className="aspect-368/229 w-full shrink-0 overflow-hidden rounded-sm"
          data-testid="plan-card-marketing-image"
        >
          {/* Decorative: the parent RadioGroupPrimitive.Item already supplies the accessible name via aria-label */}
          <Image
            src={image.src}
            alt=""
            width={image.width}
            height={image.height}
            className="pointer-events-none size-full object-cover"
          />
        </div>
      )}
      <div
        id={getPlanCardDetailsId(id)}
        className="flex w-full flex-col items-center gap-3"
      >
        {alreadySubscribed ? <PlanCardSubscribedLabel /> : pricingSlot}
        {benefits && benefits.length > 0 && (
          <PlanCardBenefits benefits={benefits} compact={showDueToday} />
        )}
        {showDueToday && salesTaxNote && (
          <div className="bg-bg-badge-primary-default w-full rounded-sm px-4 py-3">
            <p className="body-xs-regular text-text-base-secondary text-center">
              {salesTaxNote}
            </p>
          </div>
        )}
        {showDueToday && (
          <>
            <Separator decorative className="w-full" />
            <PlanCardMarketingDueToday
              savingsLabel={savingsLabel}
              dueToday={dueToday}
            />
          </>
        )}
      </div>
    </>
  );
}

// Main component

export const PlanCard = ({
  selected = false,
  className,
  pricingSlot,
  variant,
  plan,
}: PlanCardProps) => {
  return (
    <div
      className={cn(
        "rounded-base bg-bg-base-primary flex w-full flex-col items-center gap-4 border-[length:var(--border-width-thin)] border-solid",
        variant === "marketing" ? "px-8 py-10" : "px-5 pt-4 pb-6 md:px-6",
        selected ? "border-border-base-tertiary" : "border-border-base-primary",
        variant === "marketing" &&
          selected &&
          "drop-shadow-[0px_25px_25px_var(--box-shadow-2xl)]",
        plan.alreadySubscribed && "opacity-70",
        className,
      )}
    >
      {variant === "marketing" ? (
        <PlanCardMarketingContent
          plan={plan}
          selected={selected}
          pricingSlot={pricingSlot}
        />
      ) : (
        <PlanCardStandardContent
          plan={plan}
          selected={selected}
          pricingSlot={pricingSlot}
        />
      )}
    </div>
  );
};

PlanCard.displayName = "PlanCard";
