import { Avatar } from "@/components/Avatar/Avatar";
import type { AvatarProps } from "@/components/Avatar/Avatar";
import { AuthorHeaderBio } from "@/components/AuthorHeader/AuthorHeaderBio";
import { AuthorSocialLinks } from "@/components/AuthorHeader/AuthorSocialLinks";
import { AuthorSubNav } from "@/components/AuthorHeader/AuthorSubNav";
import type {
  AuthorBioValue,
  AuthorSocialLink,
  AuthorSubNavSection,
} from "@/components/AuthorHeader/author-header-types";
import { FollowButton } from "@/components/FollowButton/FollowButton";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

export type AuthorHeaderProps = Readonly<{
  authorId: string;
  className?: string;
  headshot?: Pick<AvatarProps, "firstName" | "image" | "lastName" | "src">;
  name: string;
  bio?: AuthorBioValue;
  shortBio: AuthorBioValue;
  socialLinks: AuthorSocialLink[];
  sections: AuthorSubNavSection[];
}>;

export const AuthorHeader = ({
  authorId,
  className,
  headshot,
  name,
  bio,
  shortBio,
  socialLinks,
  sections,
}: AuthorHeaderProps) => (
  <header
    className={cn(
      "themedark bg-bg-base-secondary text-text-base-primary pt-global-nav w-full",
      className,
    )}
    data-testid="author-header-root"
    id="top"
  >
    <div className="grid-standard gap-y-8 pt-14 lg:gap-y-14">
      <Avatar
        {...headshot}
        alt={name}
        className="col-span-4 size-43 md:col-span-12 lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:size-75"
        sizes="(min-width: 1024px) 300px, 172px"
      />
      <div className="col-span-4 flex min-w-0 flex-col items-start gap-6 md:col-span-12 lg:col-span-8 lg:col-start-1 lg:row-start-1">
        <div className="flex flex-col items-start gap-4 lg:flex-row lg:gap-6">
          <h1 className="heading-xl-regular lg:display-sm-regular m-0">
            {name}
          </h1>
          <div className="flex items-center gap-2 lg:pt-4">
            <FollowButton
              name={name}
              targetId={authorId}
              targetType="author"
              size="sm"
            />
            <AuthorSocialLinks links={socialLinks} name={name} />
          </div>
        </div>
        <AuthorHeaderBio bio={bio} shortBio={shortBio} />
      </div>
      <div className="col-span-4 flex flex-col md:col-span-12">
        <Separator className="w-full" />
        <AuthorSubNav sections={sections} />
        <Separator className="mt-6 w-full" />
      </div>
    </div>
  </header>
);

AuthorHeader.displayName = "AuthorHeader";
