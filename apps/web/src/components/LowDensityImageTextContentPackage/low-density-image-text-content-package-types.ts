import type { ImageProps } from "@/components/Image/Image";

export type LowDensityImageTextItem = Readonly<{
  id: string;
  image: ImageProps;
  text: string;
}>;
