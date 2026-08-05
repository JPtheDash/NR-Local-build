import type { SVGProps } from "react";

export const CreditCardIcon = (props: Readonly<SVGProps<SVGSVGElement>>) => (
  <svg
    width={16}
    height={16}
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Path scaled to fit 16×16 with inset matching Figma's inset-[17.71%_5.21%] */}
    <g transform="translate(0.834, 2.834)">
      <path
        d="M12.5 0C13.5123 5.153e-07 14.3327 0.82079 14.333 1.83301V8.5C14.333 9.51252 13.5125 10.333 12.5 10.333H1.83301C0.820776 10.3327 2.57649e-07 9.51231 0 8.5V1.83301C0.000357079 0.821 0.820996 0.000340591 1.83301 0H12.5ZM1 4.33398V8.5C1 8.96003 1.37306 9.33267 1.83301 9.33301H12.5C12.9602 9.33301 13.333 8.96024 13.333 8.5V4.33398H1ZM1.83301 1C1.37328 1.00034 1.00036 1.37328 1 1.83301V3.33398H13.333V1.83301C13.3327 1.37307 12.96 1 12.5 1H1.83301Z"
        fill="currentColor"
      />
    </g>
  </svg>
);
