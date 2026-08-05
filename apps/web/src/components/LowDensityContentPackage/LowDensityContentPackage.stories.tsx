import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { LowDensityContentPackage } from "@/components/LowDensityContentPackage/LowDensityContentPackage";
import { LowDensityImageTextContentPackage } from "@/components/LowDensityImageTextContentPackage/LowDensityImageTextContentPackage";
import { mockImageTextItems } from "@/components/LowDensityImageTextContentPackage/LowDensityImageTextContentPackage.mocks";
import type { LowDensityImageTextItem } from "@/components/LowDensityImageTextContentPackage/low-density-image-text-content-package-types";
import type { ComponentProps } from "react";
import {
  createAuthorItems,
  createMagazineItems,
  createMediaItems,
  mixedLengthMagazineItems,
} from "./LowDensityContentPackage.mocks";

type LowDensityContentPackageProps = ComponentProps<
  typeof LowDensityContentPackage
>;

const carouselItemCount = 8;

const packageArgs = {
  items: createMediaItems(carouselItemCount, "media"),
  label: "watch now",
  topSpacing: true,
};

const renderLowDensityContentPackage = (
  args: LowDensityContentPackageProps,
) => <LowDensityContentPackage {...args} />;

// The image & text layout is a variant of this package, so its stories live
// here; it takes its own item shape, hence the dedicated render.
const renderImageTextCards =
  (items: LowDensityImageTextItem[]) =>
  ({
    bottomSpacing,
    headingAs,
    label,
    topSpacing,
  }: LowDensityContentPackageProps) => (
    <LowDensityImageTextContentPackage
      bottomSpacing={bottomSpacing}
      headingAs={headingAs}
      items={items}
      label={label}
      topSpacing={topSpacing}
    />
  );

const meta = {
  title: "Blocks/Low Density Content Package",
  component: LowDensityContentPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Horizontal content package for media, author, and magazine carousels. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    topSpacing: { control: "boolean" },
    bottomSpacing: { control: "boolean" },
    headingAs: { control: "select", options: ["h2", "h3", "h4"] },
    items: { control: false },
  },
  args: packageArgs,
} satisfies Meta<typeof LowDensityContentPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const MediaCard: Story = {
  args: {
    items: createMediaItems(carouselItemCount, "media"),
    label: "watch now",
  },
  globals: {
    viewport: { isRotated: false, value: "desktop" },
  },
  render: renderLowDensityContentPackage,
};

export const MediaCardMobile: Story = {
  args: {
    items: createMediaItems(carouselItemCount, "media"),
    label: "watch now",
  },
  globals: {
    viewport: { isRotated: false, value: "mobile" },
  },
  render: renderLowDensityContentPackage,
};

export const AuthorCard: Story = {
  args: {
    items: createAuthorItems(carouselItemCount, "author"),
    label: "featured authors",
  },
  globals: {
    viewport: { isRotated: false, value: "desktop" },
  },
  render: renderLowDensityContentPackage,
};

export const AuthorCardMobile: Story = {
  args: {
    items: createAuthorItems(carouselItemCount, "author"),
    label: "featured authors",
  },
  globals: {
    viewport: { isRotated: false, value: "mobile" },
  },
  render: renderLowDensityContentPackage,
};

export const MagazineCard: Story = {
  args: {
    items: createMagazineItems(carouselItemCount, "magazine"),
    label: "from the magazine",
  },
  globals: {
    viewport: { isRotated: false, value: "desktop" },
  },
  render: renderLowDensityContentPackage,
};

export const MagazineCardMobile: Story = {
  args: {
    items: createMagazineItems(carouselItemCount, "magazine"),
    label: "from the magazine",
  },
  globals: {
    viewport: { isRotated: false, value: "mobile" },
  },
  render: renderLowDensityContentPackage,
};

export const FiveMediaCards: Story = {
  args: {
    items: createMediaItems(5, "carousel-five"),
    label: "watch now",
  },
  globals: {
    viewport: { isRotated: false, value: "desktop" },
  },
  render: renderLowDensityContentPackage,
};

export const MagazineCardMixedLengths: Story = {
  args: {
    items: mixedLengthMagazineItems,
    label: "trending now",
  },
  globals: {
    viewport: { isRotated: false, value: "desktop" },
  },
  render: renderLowDensityContentPackage,
};

export const ImageTextCards: Story = {
  args: {
    label: "what you get",
  },
  render: renderImageTextCards(mockImageTextItems),
};

export const ImageTextCardsTwoUp: Story = {
  args: {
    label: "what you get",
  },
  render: renderImageTextCards(mockImageTextItems.slice(0, 2)),
};

export const WithoutTopSpacing: Story = {
  args: {
    ...packageArgs,
    topSpacing: false,
  },
  render: renderLowDensityContentPackage,
};
