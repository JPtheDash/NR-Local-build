import type { SVGProps } from "react";

import { cn } from "@/lib/cn";

export const RelatedStoriesArrowIcon = ({
  className,
  ...props
}: Readonly<SVGProps<SVGSVGElement>>) => (
  <svg
    aria-hidden="true"
    className={cn("h-4.75 w-7.25 shrink-0", className)}
    height={19}
    viewBox="0 0 29 19"
    width={29}
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      // eslint-disable-next-line better-tailwindcss/enforce-canonical-classes -- The canonical version doesn't work here
      className="fill-[var(--colors-text-icon-_quaternary)]"
      d="M29 9.04927C29 8.66788 29 8.35584 29 8.35584C25.3967 6.55292 21.6894 3.67518 20.3728 0C19.5412 0.693431 18.7443 1.31752 17.9128 2.04562C19.7145 5.09672 22.1744 7.24635 25.3274 8.70255C24.6344 8.73723 24.0108 8.66788 23.3524 8.5292C21.3082 8.07847 19.2294 7.90511 17.1505 7.93978C13.8244 7.93978 0 7.83577 0 7.83577V9.04927V11.0949C0 11.0949 13.8244 11.0255 17.1505 11.0602C19.264 11.0949 21.3082 10.9215 23.3524 10.4361C23.9761 10.2974 24.6344 10.2281 25.3274 10.2628C22.2091 11.719 19.7491 13.8686 17.9128 16.9544C18.779 17.6478 19.5412 18.2719 20.3728 19C21.6894 15.3248 25.3967 12.4471 29 10.6442C29 10.5748 29 9.43066 29 9.04927Z"
    />
  </svg>
);
