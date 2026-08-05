import { useId } from "react";

import type { SocialEmbedDisplayProps } from "@/components/ArticleBody/SocialEmbedDisplay";
import { SocialEmbedDisplay } from "@/components/ArticleBody/SocialEmbedDisplay";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import type { SectionHeaderHeadingTag } from "@/components/SectionHeader/SectionHeader";
import { GridSpacerRow } from "@/components/ui/spacer/grid-spacer-row";
import { cn } from "@/lib/cn";

export type AuthorSocialFeedPost = SocialEmbedDisplayProps &
  Readonly<{ id: string }>;

export type AuthorSocialFeedPackageProps = Readonly<{
  className?: string;
  headingAs?: SectionHeaderHeadingTag;
  id?: string;
  label: string;
  posts: AuthorSocialFeedPost[];
}>;

export const AuthorSocialFeedPackage = ({
  className,
  headingAs = "h2",
  id,
  label,
  posts,
}: AuthorSocialFeedPackageProps) => {
  const headingId = useId();

  if (posts.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn("grid-standard bg-bg-base-primary", className)}
      data-testid="author-social-feed-root"
      id={id}
    >
      <GridSpacerRow />
      <div className="col-span-4 flex w-full min-w-0 flex-col gap-6 md:col-span-12">
        <SectionHeader
          headingAs={headingAs}
          headingId={headingId}
          label={label}
          size="md"
        />
        <ul
          className="m-0 grid list-none grid-cols-1 items-start gap-4 p-0 lg:grid-cols-2 lg:gap-(--grid-gutter)"
          role="list"
        >
          {posts.map(({ id: postId, ...post }) => (
            <li className="min-w-0" key={postId}>
              <SocialEmbedDisplay {...post} />
            </li>
          ))}
        </ul>
      </div>
      <GridSpacerRow />
    </section>
  );
};

AuthorSocialFeedPackage.displayName = "AuthorSocialFeedPackage";
