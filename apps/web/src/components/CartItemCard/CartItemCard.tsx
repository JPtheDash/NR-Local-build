"use client";

import { useT } from "next-i18next/client";

import { Badge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { InlineBanner } from "@/components/InlineBanner/InlineBanner";
import { ProductThumbnail } from "@/components/ProductThumbnail/ProductThumbnail";
import type { ProductThumbnailProps } from "@/components/ProductThumbnail/ProductThumbnail";
import { Separator } from "@/components/ui/separator/separator";

export type CartItemSectionProps = Readonly<{
  name: string;
  description?: string;
  thumbnail?: ProductThumbnailProps["variant"];
  lineLabel: string;
  price: string;
  regularPrice?: string;
  discountLabel?: string;
  salePriceUntil?: string;
  billingNote?: string;
  salesTaxNote?: string;
  showRemoveButton?: boolean;
  onRemove?: () => void;
}>;

export type CartItemCardProps = Readonly<{
  items: CartItemSectionProps[];
  dueToday?: string;
  savingsLabel?: string;
}>;

function CartItemSection({
  item,
  isFirst,
}: Readonly<{
  item: CartItemSectionProps;
  isFirst: boolean;
}>) {
  const { t } = useT("subscription");
  const { showRemoveButton = false } = item;
  const thumbnail = item.thumbnail ?? "subscription";

  return (
    <>
      {!isFirst && <Separator decorative />}

      <div className="flex items-start gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-3 self-stretch">
          <div className="flex flex-col gap-1.5">
            <p className="heading-sm-regular">{item.name}</p>
            {item.description != null && (
              <p className="body-xs-regular text-text-base-secondary">
                {item.description}
              </p>
            )}
          </div>
          {showRemoveButton && item.onRemove != null && (
            <Button variant="tertiary" size="sm" onClick={item.onRemove}>
              {t("cart.removeFromCart")}
            </Button>
          )}
        </div>

        <ProductThumbnail size="lg" variant={thumbnail} />
      </div>

      <Separator decorative />

      <div className="flex items-center justify-between">
        <p className="body-xs-regular text-text-base-secondary">
          {item.lineLabel}
        </p>
        <div className="flex items-center gap-2">
          {item.regularPrice != null && (
            <span className="heading-2xs-regular line-through">
              {item.regularPrice}
            </span>
          )}
          <span className="heading-2xs-regular">{item.price}</span>
        </div>
      </div>

      <InlineBanner
        headline={item.discountLabel}
        detail={
          [item.salePriceUntil, item.billingNote]
            .filter((s): s is string => s != null)
            .join(" | ") || undefined
        }
        footerNote={item.salesTaxNote}
      />
    </>
  );
}

export function CartItemCard({
  items,
  dueToday,
  savingsLabel,
}: CartItemCardProps) {
  const { t } = useT("subscription");

  return (
    <div className="bg-bg-base-tertiary border-border-base-primary rounded-base flex flex-col gap-4 border p-6">
      {items.map((item, index) => (
        <CartItemSection key={item.name} item={item} isFirst={index === 0} />
      ))}

      {dueToday != null && (
        <div className="flex items-center justify-between">
          <p className="body-xs-regular text-text-base-secondary">
            {t("planCard.dueToday")}
          </p>
          <div className="flex items-center gap-3">
            {savingsLabel != null && (
              <Badge label={savingsLabel} size="sm" variant="default" />
            )}
            <span className="heading-lg-regular">{dueToday}</span>
          </div>
        </div>
      )}
    </div>
  );
}
