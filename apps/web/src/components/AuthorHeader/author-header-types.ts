import type { PortableTextProps } from "@portabletext/react";

/** Bios are Portable Text: an array of blocks. */
export type AuthorBioValue = Extract<
  NonNullable<PortableTextProps["value"]>,
  readonly unknown[]
>;

export type AuthorSocialLink = Readonly<{
  platform: string;
  url: string;
}>;

export type AuthorSubNavSection = Readonly<{
  id: string;
  label: string;
}>;
