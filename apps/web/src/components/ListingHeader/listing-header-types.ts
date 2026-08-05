import type { ImageProps } from "@/components/Image/Image";

/**
 * The image props a listing header honours. `ImageProps` is the whole of
 * `next/image`, and anything outside this set would be accepted and silently
 * dropped — `onLoad` would additionally not survive the server boundary.
 */
export type ListingHeaderImage = Readonly<
  Pick<ImageProps, "alt" | "src" | "width" | "height" | "sizes">
>;

/** One entry in a listing header's sub-navigation. */
export type ListingHeaderNavItem = Readonly<{
  label: string;
  href: string;
  isCurrent: boolean;
}>;

/**
 * A topic a listing header can be showing — the L1 it belongs to, or one of
 * its L2s. Selecting an L2 makes it the subject, so it carries everything the
 * header renders rather than just a navigation label.
 */
export type ListingHeaderTopic = Readonly<{
  id: string;
  title: string;
  href: string;
  description?: string;
  logo?: ListingHeaderImage;
}>;
