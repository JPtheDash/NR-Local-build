import { Avatar } from "@/components/Avatar/Avatar";
import type { ImageProps } from "@/components/Image/Image";
import { cn } from "@/lib/cn";

export type MediaCardAvatar = Readonly<{
  alt: string;
  src: ImageProps["src"];
}>;

type MediaCardAvatarsProps = Readonly<{
  avatars: readonly MediaCardAvatar[];
  className?: string;
}>;

/* Reversed with flex-row-reverse so the leftmost avatar paints on top. */
export const MediaCardAvatars = ({
  avatars,
  className,
}: MediaCardAvatarsProps) => (
  <span className={cn("isolate flex flex-row-reverse items-center", className)}>
    {avatars.toReversed().map((avatar, index) => (
      <Avatar
        key={avatar.alt}
        alt={avatar.alt}
        className={cn(
          "border-border-base-primary border",
          index > 0 && "-mr-2",
        )}
        size="md"
        src={avatar.src}
      />
    ))}
  </span>
);

MediaCardAvatars.displayName = "MediaCardAvatars";
