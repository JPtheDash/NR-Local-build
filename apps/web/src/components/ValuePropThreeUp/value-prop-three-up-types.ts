import type { ComponentProps } from "react";

import type { ImageProps } from "@/components/Image/Image";

export type ValuePropThreeUpItem = Readonly<{
  id: string;
  image: ImageProps;
  text: string;
}>;

export type ValuePropThreeUpContentPackageProps = Readonly<
  Omit<ComponentProps<"section">, "children"> & {
    items: ValuePropThreeUpItem[];
    label: string;
    topSpacing?: boolean;
  }
>;
