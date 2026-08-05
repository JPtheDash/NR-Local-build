import type { ValuePropThreeUpContentPackageProps } from "@/components/ValuePropThreeUp/value-prop-three-up-types";

const mockValuePropImage = (alt: string) =>
  ({
    alt,
    height: 80,
    src: "https://placeholdit.com/80x80/dddddd/999999",
    width: 80,
  }) as const;

export const mockValuePropThreeUpLabel = "What You Get";

export const mockValuePropThreeUpItems: ValuePropThreeUpContentPackageProps["items"] =
  [
    {
      id: "value-prop-1",
      image: mockValuePropImage("Megaphone icon"),
      text: "Sharp, principled commentary from America's leading conservative voices",
    },
    {
      id: "value-prop-2",
      image: mockValuePropImage("Open mouth icon"),
      text: "Rigorously reported, independent of political fashion or media consensus",
    },
    {
      id: "value-prop-3",
      image: mockValuePropImage("Microphone icon"),
      text: "Sharp, principled commentary from America's leading conservative voices",
    },
  ];

export const mockValuePropThreeUpContentPackage: ValuePropThreeUpContentPackageProps =
  {
    items: mockValuePropThreeUpItems,
    label: mockValuePropThreeUpLabel,
    topSpacing: true,
  };
