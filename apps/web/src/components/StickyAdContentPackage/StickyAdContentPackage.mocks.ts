import type { StickyAdContentPackageItem } from "@/components/StickyAdContentPackage/StickyAdContentPackage";
import type { BylineAuthor } from "@/components/ui/byline/byline";

export const mockAuthors = [
  {
    _id: "author-1",
    href: "/author/first-last-name",
    name: "First Last Name",
  },
] as const satisfies readonly BylineAuthor[];

export const mockCardTitle = "Card Title Lorem Ipsum Dolor Sit Amet";

const storyPlaceholderImage = (width: number, height: number, alt: string) => ({
  alt,
  height,
  src: `https://placeholdit.com/${width}x${height}/dddddd/999999`,
  width,
});

/** 16:9 card image — matches Figma aspect ratio for stacked cards. */
export const mockStickyAdCardImage = storyPlaceholderImage(
  160,
  90,
  "Landscape placeholder for article card",
);

export function makeStickyAdItem(
  id: string,
  title: string = mockCardTitle,
): StickyAdContentPackageItem {
  return {
    id,
    title,
    href: `/article/${id}`,
    image: mockStickyAdCardImage,
    authors: [...mockAuthors],
  };
}

export const mockStickyAdItems: StickyAdContentPackageItem[] = [
  makeStickyAdItem("1"),
  makeStickyAdItem("2"),
  makeStickyAdItem("3"),
  makeStickyAdItem("4"),
  makeStickyAdItem("5"),
  makeStickyAdItem("6"),
];
