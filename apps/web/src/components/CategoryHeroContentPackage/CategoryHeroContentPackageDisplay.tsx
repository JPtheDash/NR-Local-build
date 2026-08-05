import { useId } from "react";

import { AdPlaceholder } from "@/components/AdPlaceholder/AdPlaceholder";
import type { CategoryHeroContentPackageDisplayProps } from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackage.types";
import { CategoryHeroFeatureCard } from "@/components/CategoryHeroContentPackage/CategoryHeroFeatureCard";
import { CategoryHeroRailCard } from "@/components/CategoryHeroContentPackage/CategoryHeroRailCard";
import { CategoryHeroStoryCard } from "@/components/CategoryHeroContentPackage/CategoryHeroStoryCard";
import { Separator } from "@/components/ui/separator/separator";
import { Spacer } from "@/components/ui/spacer/spacer";
import { FREESTAR_AD_PLACEMENT_USAGE } from "@/lib/ads/freestar-ad-placement-usage";
import { cn } from "@/lib/cn";

const gutterRuleClassName = cn(
  "absolute inset-y-0 right-[calc(var(--grid-gutter)/-2)]",
  "hidden translate-x-1/2 lg:block",
);

const CategoryHeroSpacerRow = () => (
  <>
    <Spacer
      className="col-span-4 md:col-span-12 lg:hidden"
      data-testid="category-hero-spacer"
      size="lg"
    />
    <Spacer
      className="col-span-4 hidden md:col-span-12 lg:block"
      data-testid="category-hero-spacer"
      size="xl"
    />
  </>
);

export const CategoryHeroContentPackageDisplay = ({
  hero,
  secondary,
  rail,
  topSpacing = true,
  bottomSpacing = true,
  className,
  ...rest
}: CategoryHeroContentPackageDisplayProps) => {
  const heroTitleId = useId();

  return (
    <section
      aria-labelledby={heroTitleId}
      className={cn("grid-standard lg:items-stretch lg:gap-y-0", className)}
      data-testid="category-hero-content-package"
      {...rest}
    >
      {topSpacing ? <CategoryHeroSpacerRow /> : null}
      <div className="relative col-span-4 min-w-0 md:col-span-12 lg:col-span-5">
        <CategoryHeroFeatureCard
          authors={hero.authors}
          bylineIntro={hero.bylineIntro}
          duration={hero.duration}
          href={hero.href}
          media={hero.media}
          mediaType={hero.mediaType}
          title={hero.title}
          titleId={heroTitleId}
          videoBadgeLabel={hero.videoBadgeLabel}
        />
        <Separator className={gutterRuleClassName} orientation="vertical" />
      </div>
      <div className="relative col-span-4 min-w-0 md:col-span-12 lg:col-span-4">
        <CategoryHeroStoryCard
          authors={secondary.authors}
          bylineIntro={secondary.bylineIntro}
          duration={secondary.duration}
          href={secondary.href}
          media={secondary.media}
          mediaType={secondary.mediaType}
          title={secondary.title}
          videoBadgeLabel={secondary.videoBadgeLabel}
        />
        <Separator className={gutterRuleClassName} orientation="vertical" />
      </div>
      <Separator
        className="col-span-4 md:col-span-12 lg:hidden"
        orientation="horizontal"
      />
      <div className="col-span-4 flex min-w-0 flex-col items-center gap-8 md:col-span-12 lg:col-span-3">
        <CategoryHeroRailCard
          authors={rail.authors}
          bylineIntro={rail.bylineIntro}
          contributors={rail.contributors}
          duration={rail.duration}
          eyebrow={rail.eyebrow}
          href={rail.href}
          media={rail.media}
          mediaType={rail.mediaType}
          title={rail.title}
          videoBadgeLabel={rail.videoBadgeLabel}
        />
        <AdPlaceholder
          className="py-0"
          includeBackground={false}
          variant={FREESTAR_AD_PLACEMENT_USAGE.categoryHeroRail.variant}
        />
      </div>
      {bottomSpacing ? <CategoryHeroSpacerRow /> : null}
    </section>
  );
};

CategoryHeroContentPackageDisplay.displayName =
  "CategoryHeroContentPackageDisplay";
