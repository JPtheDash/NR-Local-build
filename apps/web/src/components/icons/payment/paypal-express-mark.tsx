/* eslint-disable better-tailwindcss/no-restricted-classes -- Brand wallet mark uses exact asset dimensions from design files */
/* eslint-disable @next/next/no-img-element -- Static payment brand mark rendered at exact design dimensions */

import type { ImgHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type ExpressMarkProps = Readonly<
  Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt">
>;

export function PaypalExpressMark({ className, ...props }: ExpressMarkProps) {
  return (
    <img
      src="/images/payment/paypal.svg"
      alt=""
      width={66}
      height={16}
      className={cn("h-4 w-[65.525px] shrink-0", className)}
      aria-hidden
      {...props}
    />
  );
}
