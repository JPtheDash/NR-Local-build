import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactNode } from "react";
import type { SanityImageSource } from "@sanity/image-url";
import Link from "next/link";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { GlobalNavigationFeaturedColumn } from "@/components/GlobalNavigation/GlobalNavigationFeaturedColumn";
import {
  sampleFeaturedArticles,
  sampleMagazinePromo,
} from "@/components/GlobalNavigation/GlobalNavigation.mocks";
import type { MagazinePromo } from "@/components/GlobalNavigation/GlobalNavigation.types";
import { mobileMenuSectionHeadingClassName } from "@/components/GlobalNavigation/global-navigation-variants";
import { Image } from "@/components/Image/Image";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

type FeaturedColumnStoryArgs = {
  layout: "desktop" | "mobile";
  articleCount: number;
  showMagazinePromo: boolean;
  showColumnImage: boolean;
};

function FeaturedColumnStory({
  layout,
  articleCount,
  showMagazinePromo,
  showColumnImage,
}: Readonly<FeaturedColumnStoryArgs>) {
  const articles = sampleFeaturedArticles.slice(0, articleCount);
  const columnImage = showColumnImage
    ? ({
        asset: {
          _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
          _type: "reference",
        },
      } satisfies SanityImageSource)
    : undefined;

  return (
    <GlobalNavigationFeaturedColumn
      articles={articles}
      columnImage={columnImage}
      columnImageAlt="The Corner"
      layout={layout}
      magazinePromo={showMagazinePromo ? sampleMagazinePromo : undefined}
    />
  );
}

type StoryFeaturedMediaHero = Readonly<{
  title: string;
  href: string;
  imageUrl: string;
  duration?: string;
}>;

const sampleFeaturedMediaHero: StoryFeaturedMediaHero = {
  title: "With the War in Iran, the Press Is Not the Story",
  href: "/articles/war-in-iran-press",
  imageUrl: "/avatar.jpg",
  duration: "11:30",
};

type StoryLayoutProps = Readonly<{
  layout: "desktop" | "mobile";
}>;

function resolveStorySectionClassNames(layout: "desktop" | "mobile") {
  const isMobile = layout === "mobile";

  return {
    headingClassName: isMobile
      ? mobileMenuSectionHeadingClassName
      : "heading-sm-medium",
    sectionGapClassName: isMobile ? "gap-4" : "gap-6",
  };
}

function StoryFeaturedMediaHeroCard({
  mediaHero,
}: Readonly<{ mediaHero: StoryFeaturedMediaHero }>) {
  return (
    <Link
      className={cn(
        "relative block h-87.5 w-full overflow-hidden rounded-sm",
        "focus-ring",
      )}
      href={mediaHero.href}
    >
      <Image
        alt=""
        className="object-cover"
        fill
        sizes="280px"
        src={mediaHero.imageUrl}
      />
      <div
        aria-hidden
        className="absolute inset-0 rounded-sm bg-linear-to-b from-transparent from-48% to-black/60 to-88%"
      />
      <div className="absolute inset-x-6 bottom-6 flex items-start gap-2.5">
        <p className="heading-2xs-regular min-w-0 flex-1 text-white">
          {mediaHero.title}
        </p>
        {mediaHero.duration != null && mediaHero.duration.length > 0 && (
          <span className="border-border-badge-media-default bg-bg-badge-media-default body-xs-regular inline-flex shrink-0 rounded-full border border-solid px-1.5 py-1 text-white backdrop-blur-[10px]">
            {mediaHero.duration}
          </span>
        )}
      </div>
    </Link>
  );
}

function StoryFeaturedMagazineColumn({
  promo,
}: Readonly<{ promo: MagazinePromo }>) {
  const { t } = useT("navigation");
  const headline = promo.headline ?? promo.title;

  return (
    <div className="flex w-full flex-col gap-6">
      <Link
        className={cn("relative block aspect-390/520 w-full", "focus-ring")}
        href={promo.href}
      >
        <Image
          alt={promo.coverImageAlt}
          className="object-cover"
          fill
          sizes="280px"
          src={promo.coverImageUrl ?? ""}
        />
      </Link>
      <div className="flex w-full flex-col gap-6">
        {promo.issueLabel.length > 0 && (
          <p className="body-xs-medium text-text-base-tertiary">
            {promo.issueLabel}
          </p>
        )}
        <div className="flex flex-col gap-1">
          <p className="heading-md-regular">{headline}</p>
          {promo.description != null && promo.description.length > 0 && (
            <p className="body-sm-regular">{promo.description}</p>
          )}
        </div>
        <Button asChild size="sm" variant="primary">
          <Link href={promo.href}>{t("featured.readNow")}</Link>
        </Button>
      </div>
    </div>
  );
}

function StoryFeaturedMediaHeroLayout({ layout }: StoryLayoutProps) {
  const { t } = useT("navigation");
  const { headingClassName, sectionGapClassName } =
    resolveStorySectionClassNames(layout);

  return (
    <section className={cn("flex w-full flex-col", sectionGapClassName)}>
      <h2 className={headingClassName}>{t("featured.heading")}</h2>
      <div className={cn("flex w-full flex-col", sectionGapClassName)}>
        <Separator orientation="horizontal" />
        <StoryFeaturedMediaHeroCard mediaHero={sampleFeaturedMediaHero} />
      </div>
    </section>
  );
}

function StoryFeaturedMagazineLayout({
  layout,
  promo,
}: Readonly<StoryLayoutProps & { promo: MagazinePromo }>) {
  const { headingClassName, sectionGapClassName } =
    resolveStorySectionClassNames(layout);

  return (
    <section className={cn("flex w-full flex-col", sectionGapClassName)}>
      <h2 className={headingClassName}>{promo.title}</h2>
      <StoryFeaturedMagazineColumn promo={promo} />
    </section>
  );
}

const meta = {
  title: "GlobalNavigation/GlobalNavigationFeaturedColumn",
  component: FeaturedColumnStory,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      story: {
        iframeHeight: 520,
      },
    },
  },
  argTypes: {
    layout: {
      control: "inline-radio",
      options: ["desktop", "mobile"],
    },
    articleCount: {
      control: { type: "range", min: 0, max: 3, step: 1 },
    },
    showMagazinePromo: {
      control: "boolean",
    },
    showColumnImage: {
      control: "boolean",
    },
  },
  args: {
    layout: "desktop",
    articleCount: 3,
    showMagazinePromo: true,
    showColumnImage: false,
  },
} satisfies Meta<typeof FeaturedColumnStory>;

export default meta;

type Story = StoryObj<typeof meta>;

const desktopFeaturedDecorator = (Story: () => ReactNode) => (
  <div className="bg-bg-base-primary w-70 px-5 py-4">
    <Story />
  </div>
);

const mobileFeaturedDecorator = (Story: () => ReactNode) => (
  <div className="bg-bg-base-primary w-87.5 px-5 py-4">
    <Story />
  </div>
);

export const Playground: Story = {
  decorators: [desktopFeaturedDecorator],
};

export const Desktop: Story = {
  args: {
    layout: "desktop",
    articleCount: 3,
    showMagazinePromo: true,
    showColumnImage: false,
  },
  decorators: [desktopFeaturedDecorator],
  parameters: { controls: { disable: true } },
};

export const Mobile: Story = {
  args: {
    layout: "mobile",
    articleCount: 3,
    showMagazinePromo: true,
    showColumnImage: false,
  },
  decorators: [mobileFeaturedDecorator],
  parameters: { controls: { disable: true } },
};

export const DesktopWithColumnImage: Story = {
  args: {
    layout: "desktop",
    articleCount: 3,
    showMagazinePromo: true,
    showColumnImage: true,
  },
  decorators: [desktopFeaturedDecorator],
  parameters: { controls: { disable: true } },
};

export const DesktopMediaHeroExploration: StoryObj = {
  render: () => <StoryFeaturedMediaHeroLayout layout="desktop" />,
  decorators: [desktopFeaturedDecorator],
  parameters: { controls: { disable: true } },
};

export const MobileMediaHeroExploration: StoryObj = {
  render: () => <StoryFeaturedMediaHeroLayout layout="mobile" />,
  decorators: [mobileFeaturedDecorator],
  parameters: { controls: { disable: true } },
};

export const DesktopMagazineExploration: StoryObj = {
  render: () => (
    <StoryFeaturedMagazineLayout layout="desktop" promo={sampleMagazinePromo} />
  ),
  decorators: [desktopFeaturedDecorator],
  parameters: { controls: { disable: true } },
};

export const MobileMagazineExploration: StoryObj = {
  render: () => (
    <StoryFeaturedMagazineLayout layout="mobile" promo={sampleMagazinePromo} />
  ),
  decorators: [mobileFeaturedDecorator],
  parameters: { controls: { disable: true } },
};
