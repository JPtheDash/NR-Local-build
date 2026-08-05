import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";
import { useRef, useState } from "react";

import { sampleGlobalNavigationFixtureData } from "@/components/GlobalNavigation/GlobalNavigation.mocks";
import { GlobalNavigationDesktopHeader } from "@/components/GlobalNavigation/GlobalNavigationDesktopHeader";

type GlobalNavigationDesktopHeaderStoryProps = Omit<
  ComponentProps<typeof GlobalNavigationDesktopHeader>,
  | "primaryNavRef"
  | "sectionsButtonRef"
  | "sectionsMenuOpen"
  | "openPrimaryDropdownLabel"
  | "onToggleSectionsMenu"
  | "onTogglePrimaryDropdown"
  | "onClosePrimaryDropdown"
  | "onCloseSectionsMenu"
> & {
  sectionsMenuOpen?: boolean;
  openPrimaryDropdownLabel?: string | null;
};

function GlobalNavigationDesktopHeaderStory({
  sectionsMenuOpen: initialSectionsMenuOpen = false,
  openPrimaryDropdownLabel: initialOpenPrimaryDropdownLabel = null,
  ...props
}: GlobalNavigationDesktopHeaderStoryProps) {
  const primaryNavRef = useRef<HTMLElement>(null);
  const sectionsButtonRef = useRef<HTMLButtonElement>(null);
  const [sectionsMenuOpen, setSectionsMenuOpen] = useState(
    initialSectionsMenuOpen,
  );
  const [openPrimaryDropdownLabel, setOpenPrimaryDropdownLabel] = useState<
    string | null
  >(initialOpenPrimaryDropdownLabel);

  return (
    <GlobalNavigationDesktopHeader
      {...props}
      openPrimaryDropdownLabel={openPrimaryDropdownLabel}
      primaryNavRef={primaryNavRef}
      sectionsButtonRef={sectionsButtonRef}
      sectionsMenuOpen={sectionsMenuOpen}
      onClosePrimaryDropdown={() => {
        setOpenPrimaryDropdownLabel(null);
      }}
      onCloseSectionsMenu={() => {
        setSectionsMenuOpen(false);
      }}
      onTogglePrimaryDropdown={(label) => {
        setOpenPrimaryDropdownLabel((current) =>
          current === label ? null : label,
        );
      }}
      onToggleSectionsMenu={() => {
        setOpenPrimaryDropdownLabel(null);
        setSectionsMenuOpen((open) => !open);
      }}
    />
  );
}

const meta = {
  title: "GlobalNavigation/GlobalNavigationDesktopHeader",
  component: GlobalNavigationDesktopHeaderStory,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      story: {
        iframeHeight: 280,
      },
    },
  },
  argTypes: {
    utilityMenu: { control: false },
    primaryMenu: { control: false },
    ctaLinks: { control: false },
    isSubscriber: { control: "boolean" },
    cartHref: { control: "text" },
    currentPath: { control: "text" },
    showAuthLinks: { control: "boolean" },
    sectionsMenuOpen: { control: "boolean" },
    hasExpandedMenu: { control: "boolean" },
    openPrimaryDropdownLabel: { control: "text" },
    searchPath: { control: "text" },
    searchSuggestions: { control: false },
  },
  args: {
    utilityMenu: sampleGlobalNavigationFixtureData.utilityMenu,
    primaryMenu: sampleGlobalNavigationFixtureData.primaryMenu ?? [],
    ctaLinks: sampleGlobalNavigationFixtureData.ctaLinks ?? [],
    isSubscriber: false,
    cartHref: "/cart",
    currentPath: "/",
    showAuthLinks: true,
    sectionsMenuOpen: false,
    hasExpandedMenu: true,
    openPrimaryDropdownLabel: null,
    searchPath: "/search",
    searchSuggestions:
      sampleGlobalNavigationFixtureData.searchSuggestions ?? [],
  },
  decorators: [
    (Story) => (
      <div className="bg-bg-header-primary px-6 py-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof GlobalNavigationDesktopHeaderStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const PrimaryDropdownOpen: Story = {
  args: {
    openPrimaryDropdownLabel: "Politics & Government",
  },
};

export const SectionsMenuOpen: Story = {
  args: {
    sectionsMenuOpen: true,
  },
  parameters: {
    docs: {
      story: {
        iframeHeight: 160,
      },
    },
  },
};
