import { useId } from "react";
import type { SVGProps } from "react";

/**
 * 16×9 popover pointer/caret, The triangle's base
 * sits below the 9px-tall viewBox and is masked off so only the two open
 * sides render, letting the panel's top border show through the notch.
 */
export const PointerIcon = (props: Readonly<SVGProps<SVGSVGElement>>) => {
  const maskId = useId();

  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={9}
      viewBox="0 0 16 9"
      width={16}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <mask
        height={9}
        maskUnits="userSpaceOnUse"
        width={16}
        x={0}
        y={0}
        id={maskId}
      >
        <rect fill="white" height={9} width={16} />
      </mask>
      <g mask={`url(#${maskId})`}>
        <path
          d="M8.5 3L15.5 11.5H1L8.5 3Z"
          fill="var(--color-bg-base-primary)"
          stroke="var(--color-border-button-secondary-default)"
        />
      </g>
    </svg>
  );
};
