import type { SVGProps } from "react";

export const ChevronLeftIcon = (props: Readonly<SVGProps<SVGSVGElement>>) => (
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
      clipRule="evenodd"
      d="M9.43127 3.34415C9.64615 3.54561 9.65705 3.88311 9.45559 4.09801L5.79756 7.9999L9.45559 11.9018C9.65705 12.1167 9.64615 12.4542 9.43127 12.6557C9.21638 12.8571 8.87887 12.8462 8.67742 12.6314L4.67742 8.36467C4.48509 8.15952 4.48509 7.84029 4.67742 7.63514L8.67742 3.36847C8.87887 3.15358 9.21638 3.1427 9.43127 3.34415Z"
      fill="currentColor"
      fillRule="evenodd"
    />
  </svg>
);
