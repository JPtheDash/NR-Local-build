import type { AuthorListCardProps } from "@/components/AuthorListCard/AuthorListCard";

export type AuthorContentPackageAuthor = Readonly<
  Pick<
    AuthorListCardProps,
    "articles" | "image" | "link" | "name" | "onFollowClick" | "podcast"
  > & {
    id: string;
  }
>;
