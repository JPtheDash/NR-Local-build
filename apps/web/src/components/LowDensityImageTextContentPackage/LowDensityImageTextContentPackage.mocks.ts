import type { LowDensityImageTextItem } from "@/components/LowDensityImageTextContentPackage/low-density-image-text-content-package-types";

const mockImage = {
  alt: "",
  className: "rounded-sm",
  height: 160,
  sizes: "80px",
  src: "/avatar.jpg",
  width: 160,
};

export const mockImageTextItems: LowDensityImageTextItem[] = [
  {
    id: "commentary",
    image: mockImage,
    text: "Sharp, principled commentary from America's leading conservative voices",
  },
  {
    id: "reporting",
    image: mockImage,
    text: "Rigorously reported, independent of political fashion or media consensus",
  },
  {
    id: "audio",
    image: mockImage,
    text: "Podcasts, newsletters, and live events wherever the argument is happening",
  },
];
