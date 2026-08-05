import { resolveSocialEmbed } from "@nr/shared/embed";
import {
  resolveSupportedPlatform,
  SUPPORTED_SOCIAL_PLATFORMS,
} from "@nr/shared/supported-platforms";
import { getT } from "next-i18next/server";
import { stegaClean } from "next-sanity";

import { AuthorSocialFeedPackage } from "@/components/AuthorSocialFeedPackage/AuthorSocialFeedPackage";
import type { AuthorSocialFeedPost } from "@/components/AuthorSocialFeedPackage/AuthorSocialFeedPackage";
import type { SectionHeaderHeadingTag } from "@/components/SectionHeader/SectionHeader";

type TranslateFn = Awaited<ReturnType<typeof getT>>["t"];

const mapPostUrl = (
  url: string,
  t: TranslateFn,
): AuthorSocialFeedPost | null => {
  const resolved = resolveSocialEmbed(url);
  if (resolved && resolved.platformId !== "facebook") {
    return {
      id: url,
      variant: "post",
      platformId: resolved.platformId,
      url,
      postId: resolved.postId,
      fallbackLabel: t("viewOnPlatform", { platform: resolved.platformName }),
    };
  }

  const platform = resolveSupportedPlatform(url, SUPPORTED_SOCIAL_PLATFORMS);
  if (!platform) {
    return null;
  }

  return {
    id: url,
    variant: "fallback",
    href: url,
    label: t("viewOnPlatform", { platform: platform.name }),
  };
};

type AuthorSocialFeedPackageServerProps = Readonly<{
  headingAs?: SectionHeaderHeadingTag;
  id?: string;
  label: string;
  postUrls?: string[];
}>;

export async function AuthorSocialFeedPackageServer({
  headingAs,
  id,
  label,
  postUrls,
}: AuthorSocialFeedPackageServerProps) {
  // Auto-loading the author's most recent posts is not yet supported — no
  // reliable tokenless source exists. Curated post URLs are the only feed.
  const urls = (postUrls ?? [])
    .map((url) => stegaClean(url).trim())
    .filter(Boolean);

  if (urls.length === 0) {
    return null;
  }

  const { t } = await getT("article-embeds", { lng: "en" });
  const posts = urls.flatMap((url) => mapPostUrl(url, t) ?? []);

  if (posts.length === 0) {
    return null;
  }

  return (
    <AuthorSocialFeedPackage
      headingAs={headingAs}
      id={id}
      label={label}
      posts={posts}
    />
  );
}
