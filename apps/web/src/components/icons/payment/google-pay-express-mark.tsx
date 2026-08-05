/* eslint-disable better-tailwindcss/no-restricted-classes -- Brand wallet mark uses exact asset dimensions from design files */
/* eslint-disable @next/next/no-img-element -- Static payment brand mark rendered at exact design dimensions */

import { cn } from "@/lib/cn";

type ExpressMarkProps = Readonly<{
  className?: string;
}>;

export function GooglePayExpressMark({ className }: ExpressMarkProps) {
  return (
    <span
      className={cn(
        "relative inline-block h-[22px] w-[56.452px] shrink-0",
        className,
      )}
      aria-hidden
    >
      <img
        src="/images/payment/google-pay-g.svg"
        alt=""
        className="absolute top-0 left-0 h-[18.364px] w-[18.105px]"
      />
      <img
        src="/images/payment/google-pay-text.svg"
        alt=""
        className="absolute top-[1.17px] right-0 h-[20.831px] w-[32.176px]"
      />
    </span>
  );
}
