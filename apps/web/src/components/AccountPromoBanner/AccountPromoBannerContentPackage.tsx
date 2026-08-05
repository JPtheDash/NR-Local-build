import { AccountPromoBanner } from "@/components/AccountPromoBanner/AccountPromoBanner";
import type { AccountPromoBannerProps } from "@/components/AccountPromoBanner/AccountPromoBanner";
import { cn } from "@/lib/cn";

export type AccountPromoBannerContentPackageProps = AccountPromoBannerProps &
  Readonly<{
    hideForSubscribers?: boolean;
    isSubscriber?: boolean;
  }>;

export const AccountPromoBannerContentPackage = ({
  hideForSubscribers = true,
  isSubscriber = false,
  ...bannerProps
}: AccountPromoBannerContentPackageProps) => {
  if (hideForSubscribers && isSubscriber) {
    return null;
  }

  return (
    <section className="w-full">
      <div className="grid-standard">
        <AccountPromoBanner
          {...bannerProps}
          className={cn("col-span-12", bannerProps.className)}
        />
      </div>
    </section>
  );
};

AccountPromoBannerContentPackage.displayName =
  "AccountPromoBannerContentPackage";
