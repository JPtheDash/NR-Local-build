import type { DetailedHTMLProps, HTMLAttributes } from "react";

type ViafouraElementAttributes = DetailedHTMLProps<
  HTMLAttributes<HTMLElement>,
  HTMLElement
> & {
  "vf-container-id"?: string;
};

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- augmenting React's JSX.IntrinsicElements requires namespace syntax
  namespace JSX {
    interface IntrinsicElements {
      "vf-conversations": ViafouraElementAttributes;
      "vf-conversations-count": ViafouraElementAttributes;
      "vf-tray": ViafouraElementAttributes;
      "vf-tray-trigger": ViafouraElementAttributes;
    }
  }
}
