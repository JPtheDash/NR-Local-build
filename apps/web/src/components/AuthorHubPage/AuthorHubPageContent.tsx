import { AdPlaceholder } from "@/components/AdPlaceholder/AdPlaceholder";
import { AuthorHubListing } from "@/components/AuthorHubPage/AuthorHubListing";
import { FREESTAR_AD_PLACEMENT_USAGE } from "@/lib/ads/freestar-ad-placement-usage";

export const AuthorHubPageContent = () => (
  <div className="grid-standard py-10 lg:py-20">
    <div className="col-span-4 min-w-0 md:col-span-12 lg:col-span-9">
      <AuthorHubListing
        inlineSlot={
          <AdPlaceholder
            className="lg:hidden"
            slotId="author-hub-inline-mobile-ad"
            variant={FREESTAR_AD_PLACEMENT_USAGE.authorHubRailMobile.variant}
          />
        }
      />
    </div>
    {/* self-start caps the aside at its content height, so sticky has room to
        travel; the top offset clears the collapsed fixed nav. */}
    <aside className="col-span-4 hidden min-w-0 md:col-span-12 lg:sticky lg:top-[calc(var(--global-navigation-collapsed-height)+var(--spacing-4))] lg:col-span-3 lg:flex lg:flex-col lg:items-center lg:self-start">
      <AdPlaceholder
        slotId="author-hub-rail-desktop-ad"
        variant={FREESTAR_AD_PLACEMENT_USAGE.authorHubRailDesktop.variant}
      />
    </aside>
  </div>
);

AuthorHubPageContent.displayName = "AuthorHubPageContent";
