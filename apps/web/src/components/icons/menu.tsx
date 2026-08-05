import type { SVGProps } from "react";

export const MenuIcon = (props: Readonly<SVGProps<SVGSVGElement>>) => (
  <svg
    aria-hidden="true"
    fill="none"
    height={16}
    viewBox="0 0 16 16"
    width={16}
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M2 4h12M2 8h12M2 12h12"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1.25"
    />
  </svg>
);
