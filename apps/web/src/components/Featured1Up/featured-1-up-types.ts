import type { ComponentPropsWithRef } from "react";

import type { AvatarProps } from "@/components/Avatar/Avatar";
import type { CardComponentProps } from "@/components/Card/Card";

export type Featured1UpAvatarProps = Pick<
  AvatarProps,
  "alt" | "firstName" | "image" | "lastName" | "src"
>;

export type Featured1UpProps = Readonly<
  Omit<ComponentPropsWithRef<"section">, "children"> & {
    className?: string;
    featured: Readonly<
      Pick<
        CardComponentProps,
        "authors" | "eyebrow" | "link" | "title" | "variant" | "videoDuration"
      > &
        Required<Pick<CardComponentProps, "image">> & {
          avatar?: Featured1UpAvatarProps;
        }
    >;
    relatedStories?: readonly Readonly<
      Pick<CardComponentProps, "authors" | "image" | "link" | "size" | "title">
    >[];
    topSpacing?: boolean;
  }
>;
