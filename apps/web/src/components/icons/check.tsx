import type { SVGProps } from "react";

/** 16×16 check; Figma node `5467:61800`. */
export const CheckIcon = (props: Readonly<SVGProps<SVGSVGElement>>) => (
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
      d="M12.667 4.333 6.417 10.583 3.333 7.5"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
  </svg>
);
