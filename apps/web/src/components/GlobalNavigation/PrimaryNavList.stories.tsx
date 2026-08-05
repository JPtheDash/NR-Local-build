import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { samplePrimaryMenu } from "@/components/GlobalNavigation/GlobalNavigation.mocks";
import { MenuSearchIcon } from "@/components/icons/menu-search";
import {
  PrimaryNavList,
  NavAccordionSection,
} from "@/components/GlobalNavigation/PrimaryNavList";
import { primaryNavMenuToggleSlotClassName } from "@/components/GlobalNavigation/primary-nav-list-variants";

const meta = {
  title: "Navigation/PrimaryNavList",
  component: PrimaryNavList,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  argTypes: {
    items: { control: false },
    currentPath: { control: "text" },
    openPrimaryDropdownLabel: { control: "text" },
    onTogglePrimaryDropdown: { control: false },
    onClosePrimaryDropdown: { control: false },
    leadingSlot: { control: false },
    className: { control: "text" },
    orientation: {
      control: "select",
      options: ["horizontal", "vertical"],
    },
    appearance: {
      control: "select",
      options: ["navigation", "content"],
      if: { arg: "orientation", eq: "vertical" },
      table: { defaultValue: { summary: "navigation" } },
    },
  },
  args: {
    items: samplePrimaryMenu,
    currentPath: "/politics/domestic",
    onClosePrimaryDropdown: () => {},
    onTogglePrimaryDropdown: () => {},
    openPrimaryDropdownLabel: null,
    orientation: "horizontal",
  },
  render: (args) => (
    <div className="bg-bg-header-primary w-full max-w-7xl">
      <PrimaryNavList
        {...args}
        {...(args.orientation === "vertical"
          ? { appearance: args.appearance ?? "navigation" }
          : {})}
      />
    </div>
  ),
} satisfies Meta<typeof PrimaryNavList>;

export default meta;

type Story = StoryObj<typeof meta>;

const browseAllSectionsButton = (
  <button
    aria-label="Browse all sections"
    className={primaryNavMenuToggleSlotClassName}
    type="button"
  >
    <MenuSearchIcon />
  </button>
);

export const Default: Story = {
  args: {
    items: samplePrimaryMenu,
    currentPath: "/politics/domestic",
    onClosePrimaryDropdown: () => {},
    onTogglePrimaryDropdown: () => {},
    openPrimaryDropdownLabel: null,
    leadingSlot: browseAllSectionsButton,
  },
};

export const Horizontal: Story = Default;

export const WithDefaultDropdownOpen: Story = {
  parameters: {
    docs: {
      story: {
        iframeHeight: 360,
      },
    },
  },
  args: {
    items: [
      {
        label: "Politics & Government",
        sectionHref: "/politics-government",

        children: [
          {
            label: "Election 2024",
            href: "/politics/election",
          },
          {
            label: "The Presidency",
            href: "/politics/presidency",
          },
        ],
      },
      {
        label: "Society & Culture",
        sectionHref: "/society-culture",

        children: [
          {
            label: "Education",
            href: "/society/education",
          },
          {
            label: "Religion",
            href: "/society/religion",
          },
        ],
      },
      {
        label: "Foreign Affairs & National Security",
        sectionHref: "/foreign-affairs",

        children: [
          {
            label: "Middle East",
            href: "/foreign-affairs/middle-east",
          },
          {
            label: "China",
            href: "/foreign-affairs/china",
          },
        ],
      },
      {
        label: "Economy & Business",
        sectionHref: "/economy",

        children: [
          {
            label: "Free Markets",
            href: "/economy/free-markets",
          },
          {
            label: "Taxes",
            href: "/economy/taxes",
          },
        ],
      },
      {
        label: "Law & the Courts",
        sectionHref: "/law",

        children: [
          {
            label: "Supreme Court",
            href: "/law/supreme-court",
          },
          {
            label: "Constitutional Law",
            href: "/law/constitutional",
          },
        ],
      },
      {
        label: "Arts & Entertainment",
        sectionHref: "/arts",

        children: [
          {
            label: "Books",
            href: "/arts/books",
          },
          {
            label: "Film",
            href: "/arts/film",
          },
        ],
      },
      {
        label: "Features",
        sectionHref: "/features",
        children: [
          {
            label: "The Corner",
            href: "/corner",
          },
          {
            label: "Morning Jolt",
            href: "/morning-jolt",
          },
          {
            label: "The Week",
            href: "/the-week",
          },
          {
            label: "Capital Matters",
            href: "/capital-matters",
          },
          {
            label: "Bench Memos",
            href: "/bench-memos",
          },
          {
            label: "Books, Arts & Manners",
            href: "/books-arts-manners",
          },
        ],
      },
    ],
    currentPath: "/politics/domestic",
    onClosePrimaryDropdown: () => {},
    onTogglePrimaryDropdown: () => {},
    openPrimaryDropdownLabel: "Politics & Government",
    leadingSlot: browseAllSectionsButton,
  },
};

export const WithFeaturedDropdownOpen: Story = {
  parameters: {
    docs: {
      story: {
        iframeHeight: 360,
      },
    },
  },
  args: {
    items: samplePrimaryMenu,
    onClosePrimaryDropdown: () => {},
    onTogglePrimaryDropdown: () => {},
    openPrimaryDropdownLabel: "Features",
    leadingSlot: browseAllSectionsButton,
  },
};

const verticalLinks = [
  { label: "Domestic Policy", href: "/politics/domestic" },
  { label: "Election 2024", href: "/politics/election" },
  { label: "The Presidency", href: "/politics/presidency" },
];

export const Vertical: Story = {
  parameters: {
    docs: {
      story: {
        iframeHeight: 480,
      },
    },
  },
  args: {
    items: samplePrimaryMenu,
    orientation: "vertical",
    appearance: "navigation",
  },
  render: (args) => (
    <div className="bg-bg-header-primary w-90">
      <PrimaryNavList {...args} />
    </div>
  ),
};

export const VerticalSection: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "One mobile accordion section (`NavAccordionSection`), not the full primary list.",
      },
      story: {
        iframeHeight: 280,
      },
    },
  },
  args: {
    items: [],
    orientation: "vertical",
  },
  render: () => (
    <div className="bg-bg-header-primary w-90">
      <NavAccordionSection
        defaultOpen
        label="Politics & Government"
        links={verticalLinks}
        sectionHref="/politics-government"
      />
    </div>
  ),
};
