import { Badge } from "@/components/Badge/Badge";
import { NewsletterCardMedia } from "@/components/NewsletterCard/NewsletterCardMedia";
import type { NewsletterCardMediaProps } from "@/components/NewsletterCard/NewsletterCardMedia";
import { NewsletterCardSelectControl } from "@/components/NewsletterCard/NewsletterCardSelectControl";
import type { NewsletterCardSelectControlVariant } from "@/components/NewsletterCard/NewsletterCardSelectControl";
import {
  newsletterCardFrequencyBadgeClassName,
  newsletterCardTitleVariants,
} from "@/components/NewsletterCard/newsletter-card-variants";
import type { NewsletterCardSize } from "@/components/NewsletterCard/newsletter-card-variants";
import type { ReactNode } from "react";

type NewsletterCardCopyProps = Readonly<{
  title: string;
  description?: string;
  disclaimer?: string;
  size: NewsletterCardSize;
}>;

const NewsletterCardCopy = ({
  title,
  description,
  disclaimer,
  size,
}: NewsletterCardCopyProps) => {
  const showDescription = size !== "sm" && Boolean(description);
  const showDisclaimer = Boolean(disclaimer);

  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-1.5">
      <h3 className={newsletterCardTitleVariants({ size })}>{title}</h3>
      {showDescription ? (
        <p className="body-xs-regular text-text-base-secondary w-full opacity-90">
          {description}
        </p>
      ) : null}
      {showDisclaimer ? (
        <p className="body-xs-regular text-text-base-secondary w-full">
          {disclaimer}
        </p>
      ) : null}
    </div>
  );
};

type NewsletterCardSmHeaderLayoutProps = Readonly<
  NewsletterCardMediaProps & {
    title: string;
    description?: string;
    disclaimer?: string;
    frequencyLabel: string;
    selectControl: ReactNode;
  }
>;

const NewsletterCardSmHeaderLayout = ({
  title,
  description,
  disclaimer,
  frequencyLabel,
  selectControl,
  image,
  size,
}: NewsletterCardSmHeaderLayoutProps) => (
  <div className="flex w-full items-start gap-4">
    <NewsletterCardMedia image={image} size={size} />
    <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch">
      <div className="flex w-full items-start justify-between">
        <NewsletterCardFrequencyBadge frequencyLabel={frequencyLabel} />
        <div className="shrink-0">{selectControl}</div>
      </div>
      <div className="flex w-full flex-col items-start gap-1.5 pt-1.5">
        <h3 className={newsletterCardTitleVariants({ size: "sm" })}>{title}</h3>
        {description ? (
          <p className="body-xs-regular text-text-base-secondary w-full opacity-90">
            {description}
          </p>
        ) : null}
        {disclaimer ? (
          <p className="body-xs-regular text-text-base-secondary w-full">
            {disclaimer}
          </p>
        ) : null}
      </div>
    </div>
  </div>
);

type NewsletterCardFrequencyBadgeProps = Readonly<{
  frequencyLabel: string;
}>;

const NewsletterCardFrequencyBadge = ({
  frequencyLabel,
}: NewsletterCardFrequencyBadgeProps) => (
  <Badge
    className={newsletterCardFrequencyBadgeClassName}
    label={frequencyLabel}
    size="sm"
    variant="outline"
  />
);

type NewsletterCardLayoutProps = Readonly<
  NewsletterCardMediaProps & {
    title: string;
    description?: string;
    disclaimer?: string;
    frequencyLabel: string;
    formSlot?: ReactNode;
    showSelectControl: boolean;
    selectControlVariant: NewsletterCardSelectControlVariant;
    selected: boolean;
    onSelectedChange: (selected: boolean) => void;
    selectDisabled?: boolean;
  }
>;

export const NewsletterCardLayout = ({
  title,
  description,
  disclaimer,
  frequencyLabel,
  image,
  size,
  formSlot,
  showSelectControl,
  selectControlVariant,
  selected,
  onSelectedChange,
  selectDisabled = false,
}: NewsletterCardLayoutProps) => {
  const selectControl = showSelectControl ? (
    <NewsletterCardSelectControl
      checked={selected}
      className="shrink-0"
      controlVariant={selectControlVariant}
      disabled={selectDisabled}
      onCheckedChange={(checked) => {
        if (typeof checked === "boolean") {
          onSelectedChange(checked);
        }
      }}
      title={title}
    />
  ) : null;

  if (size === "lg") {
    return (
      <div className="grid w-full grid-cols-[1fr_auto]">
        <div className="col-start-1 row-start-1">
          <NewsletterCardMedia image={image} size={size} />
        </div>
        <div className="col-start-2 row-start-1 justify-self-end">
          {selectControl}
        </div>
        <div className="col-span-2 col-start-1 row-start-2 mt-8">
          <NewsletterCardFrequencyBadge frequencyLabel={frequencyLabel} />
        </div>
        <div className="col-span-2 col-start-1 row-start-3 mt-4">
          <NewsletterCardCopy
            description={description}
            disclaimer={disclaimer}
            size={size}
            title={title}
          />
        </div>
        {formSlot ? (
          <div className="col-span-2 col-start-1 row-start-4 mt-8 w-full">
            {formSlot}
          </div>
        ) : null}
      </div>
    );
  }

  if (size === "md") {
    return (
      <div className="grid w-full grid-cols-[auto_auto_1fr] items-start gap-x-4 gap-y-6">
        <div className="col-start-1 row-start-1">
          <NewsletterCardMedia image={image} size={size} />
        </div>
        <div className="col-start-2 row-start-1 self-start">
          <NewsletterCardFrequencyBadge frequencyLabel={frequencyLabel} />
        </div>
        <div className="col-start-3 row-start-1 self-start justify-self-end">
          {selectControl}
        </div>
        <div className="col-span-3 col-start-1 row-start-2">
          <NewsletterCardCopy
            description={description}
            disclaimer={disclaimer}
            size={size}
            title={title}
          />
        </div>
        {formSlot ? (
          <div className="col-span-3 col-start-1 row-start-3 w-full">
            {formSlot}
          </div>
        ) : null}
      </div>
    );
  }

  const smHeader = (
    <NewsletterCardSmHeaderLayout
      description={description}
      disclaimer={disclaimer}
      frequencyLabel={frequencyLabel}
      image={image}
      selectControl={selectControl}
      size={size}
      title={title}
    />
  );

  if (formSlot) {
    return (
      <div className="flex w-full flex-col items-start gap-6">
        {smHeader}
        <div className="w-full">{formSlot}</div>
      </div>
    );
  }

  return smHeader;
};
