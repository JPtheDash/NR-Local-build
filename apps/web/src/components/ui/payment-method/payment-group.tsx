import type { ComponentPropsWithRef } from "react";

import { PaymentMark } from "@/components/ui/payment-method/PaymentMark";
import type { PaymentBrand } from "@/components/ui/payment-method/payment-brands";
import { defaultPaymentBrands } from "@/components/ui/payment-method/payment-brands";
import { cn } from "@/lib/cn";

export type PaymentGroupProps = Readonly<
  Omit<ComponentPropsWithRef<"div">, "children"> & {
    brands?: readonly PaymentBrand[];
    compact?: boolean;
  }
>;

export const PaymentGroup = ({
  brands = defaultPaymentBrands,
  compact = false,
  className,
  ref,
  ...props
}: PaymentGroupProps) => (
  <div
    ref={ref}
    className={cn(
      "flex shrink-0 items-center",
      compact ? "gap-0.5" : "gap-1",
      className,
    )}
    {...props}
  >
    {brands.map((brand) => (
      <PaymentMark key={brand} brand={brand} compact={compact} />
    ))}
  </div>
);

PaymentGroup.displayName = "PaymentGroup";
