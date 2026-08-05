import type { ImageProps } from "@/components/Image/Image";
import { MagazineCard } from "@/components/MagazineCard/MagazineCard";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import { cn } from "@/lib/cn";

export type MagazineGroupDisplayProps = Readonly<{
  headingLabel: string;
  coverImage: ImageProps;
  issueTitle: string;
  issueHref?: string;
  ctaLabel?: string;
  className?: string;
}>;

export const MagazineGroupDisplay = ({
  headingLabel,
  coverImage,
  issueTitle,
  issueHref,
  ctaLabel,
  className,
}: MagazineGroupDisplayProps) => (
  <section
    data-testid="magazine-group"
    className={cn("flex w-full flex-col gap-2 lg:w-45", className)}
  >
    <SectionHeader label={headingLabel} size="sm" />
    <MagazineCard
      background="image-only"
      size="md"
      image={coverImage}
      title={issueTitle}
      cta={
        issueHref && ctaLabel
          ? { label: ctaLabel, link: { href: issueHref } }
          : undefined
      }
    />
  </section>
);
