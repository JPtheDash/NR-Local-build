import { Badge } from "@/components/Badge/Badge";
import { CheckIcon } from "@/components/icons/check";
import { Checkbox } from "@/components/ui/checkbox/checkbox";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

export type SubscriptionOfferCardProps = Readonly<{
  name: string;
  headline: string;
  badge?: string;
  benefits?: string[];
  selected?: boolean;
  className?: string;
}>;

export const SubscriptionOfferCard = ({
  name,
  headline,
  badge,
  benefits,
  selected = false,
  className,
}: SubscriptionOfferCardProps) => (
  <div
    className={cn(
      "rounded-base flex w-full flex-col items-start gap-4 border-[length:var(--border-width-thin)] border-solid p-6",
      selected ? "border-border-base-tertiary" : "border-border-base-secondary",
      className,
    )}
  >
    <div className="flex w-full flex-col gap-2">
      <div className="flex w-full items-center justify-between">
        <span className="label-sm-regular tracking-[0.02em] uppercase">
          {name}
        </span>
        <Checkbox
          aria-hidden="true"
          checked={selected}
          className="pointer-events-none"
          data-testid="subscription-offer-card-indicator"
          tabIndex={-1}
          variant="circular"
        />
      </div>
      <Separator decorative color="dark" />
    </div>

    <div className="flex w-full items-center gap-3">
      <span className="heading-lg-regular">{headline}</span>
      {badge != null && <Badge label={badge} size="sm" variant="default" />}
    </div>

    {benefits != null && benefits.length > 0 && (
      <ul
        role="list"
        className="flex w-full list-none flex-col items-start gap-1 pl-0"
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
    )}
  </div>
);

SubscriptionOfferCard.displayName = "SubscriptionOfferCard";
