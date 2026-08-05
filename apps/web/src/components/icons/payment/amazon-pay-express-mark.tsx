/* eslint-disable better-tailwindcss/no-restricted-classes -- Brand wallet mark uses exact asset dimensions from design files */
/* eslint-disable @next/next/no-img-element -- Static payment brand mark rendered at exact design dimensions */

import type { ImgHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type ExpressMarkProps = Readonly<
  Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt">
>;

export function AmazonPayExpressMark({
  className,
  ...props
}: ExpressMarkProps) {
  return (
    <img
      src="/images/payment/amazon-pay.svg"
      alt=""
      width={35}
      height={22}
      className={cn("h-[22px] w-[35.23px] shrink-0", className)}
      aria-hidden
      {...props}
    />
  );
}
