import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Link from "next/link";

import {
  sampleFeaturedDropdownLinks,
  samplePoliticsDropdownLinks,
} from "@/components/GlobalNavigation/GlobalNavigation.mocks";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { ChevronUpIcon } from "@/components/icons/chevron-up";
import { GlobalNavigationDropdownPanel } from "@/components/GlobalNavigation/GlobalNavigationDropdownPanel";
import {
  Root as Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@radix-ui/react-collapsible";
import {
  navigationMenuItemActiveBorderClassName,
  navigationMenuItemHoverBorderClassName,
  navigationMenuItemPresentationVariants,
  navigationMenuTriggerVariants,
} from "@/components/ui/navigation-menu/navigation-menu-variants";
import type {
  NavigationMenuItemPresentationState,
  NavigationMenuItemSize,
  NavigationMenuItemVariant,
} from "@/components/ui/navigation-menu/navigation-menu-variants";
import {
  NavMenuItem,
  NavigationMenuItem,
  NavigationMenuNavList,
} from "@/components/ui/navigation-menu/navigation-menu";
import { cn } from "@/lib/cn";
import { Separator } from "@/components/ui/separator/separator";

const dropdownStates: NavigationMenuItemPresentationState[] = [
  "default",
  "hover",
  "active",
  "selected",
  "expanded",
];

const linkStates: NavigationMenuItemPresentationState[] = [
  "default",
  "hover",
  "active",
  "selected",
];

const sizes: NavigationMenuItemSize[] = ["lg", "sm", "sm-md-weight"];

function getSizeLabel(size: NavigationMenuItemSize): string {
  switch (size) {
    case "sm": {
      return "sm — body-xs-regular";
    }
    case "sm-md-weight": {
      return "sm-md-weight — body-xs-medium";
    }
    default: {
      return "lg — body-sm-regular";
    }
  }
}

type PresentationCellProps = Readonly<{
  label: string;
  variant: NavigationMenuItemVariant;
  size: NavigationMenuItemSize;
  state: NavigationMenuItemPresentationState;
}>;

function resolveNavMenuItemPresentationClassName({
  variant,
  size,
  state,
}: Readonly<{
  variant: NavigationMenuItemVariant;
  size: NavigationMenuItemSize;
  state: NavigationMenuItemPresentationState;
}>) {
  if (variant === "dropdown" && state === "expanded") {
    return navigationMenuItemPresentationVariants({ size, state: "expanded" });
  }

  if (state === "selected") {
    return navigationMenuItemPresentationVariants({ size, state: "selected" });
  }

  return navigationMenuItemPresentationVariants({ size, state: "default" });
}

function resolveNavMenuItemStoryStateClassName(
  state: NavigationMenuItemPresentationState,
): string | undefined {
  if (state === "hover") {
    return navigationMenuItemHoverBorderClassName;
  }

  if (state === "active") {
    return navigationMenuItemActiveBorderClassName;
  }

  return undefined;
}

function NavMenuItemPresentationCell({
  label,
  variant,
  size,
  state,
}: PresentationCellProps) {
  const className = cn(
    resolveNavMenuItemPresentationClassName({
      variant,
      size,
      state,
    }),
    resolveNavMenuItemStoryStateClassName(state),
  );

  if (variant === "link") {
    return (
      <Link
        className={className}
        href="/latest"
        onClick={(event) => {
          event.preventDefault();
        }}
      >
        {label}
      </Link>
    );
  }

  return (
    <span className={className}>
      {label}
      {state === "expanded" ? (
        <ChevronUpIcon className="size-4 shrink-0" />
      ) : (
        <ChevronDownIcon className="size-4 shrink-0" />
      )}
    </span>
  );
}

type VariantMatrixProps = Readonly<{
  label: string;
  variant: NavigationMenuItemVariant;
  states: NavigationMenuItemPresentationState[];
}>;

function NavMenuItemVariantMatrix({
  label,
  variant,
  states,
}: VariantMatrixProps) {
  return (
    <div className="flex flex-col gap-8">
      {sizes.map((size) => (
        <div className="flex flex-col gap-3" key={`${variant}-${size}`}>
          <span className="label-sm-all-caps-regular text-text-base-secondary">
            {getSizeLabel(size)}
          </span>
          <div className="flex flex-wrap items-start gap-8">
            {states.map((state) => (
              <div
                className="flex flex-col gap-2"
                key={`${variant}-${size}-${state}`}
              >
                <span className="label-sm-all-caps-regular text-text-base-secondary">
                  {state}
                </span>
                <NavMenuItemPresentationCell
                  label={label}
                  size={size}
                  state={state}
                  variant={variant}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const meta = {
  title: "UI/NavigationMenu/NavMenuItem",
  component: NavMenuItem,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      story: {
        iframeHeight: 80,
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    href: { control: "text" },
    variant: {
      control: "select",
      options: ["dropdown", "link"],
    },
    size: {
      control: "select",
      options: ["lg", "sm", "sm-md-weight"],
    },
    isExpanded: { control: "boolean" },
    ariaCurrentPage: { control: "boolean" },
    withChevron: { control: "boolean" },
    openInNewTab: { control: "boolean" },
  },
  args: {
    label: "Politics & Government",
    variant: "dropdown",
    size: "lg",
    withChevron: true,
  },
  render: (args) => (
    <NavigationMenuNavList ariaLabel="Test">
      <NavigationMenuItem>
        <NavMenuItem {...args} />
      </NavigationMenuItem>
    </NavigationMenuNavList>
  ),
} satisfies Meta<typeof NavMenuItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const FigmaMatrix: Story = {
  parameters: {
    docs: {
      story: {
        iframeHeight: 900,
      },
    },
  },
  args: {
    label: "Politics & Government",
    variant: "dropdown",
    withChevron: true,
  },
  render: () => (
    <div className="flex flex-col gap-12 p-6">
      <div className="flex flex-col gap-4">
        <span className="label-sm-all-caps-regular text-text-base-secondary">
          Dropdown
        </span>
        <NavMenuItemVariantMatrix
          label="Politics & Government"
          states={dropdownStates}
          variant="dropdown"
        />
      </div>
      <div className="flex flex-col gap-4">
        <span className="label-sm-all-caps-regular text-text-base-secondary">
          Link
        </span>
        <NavMenuItemVariantMatrix
          label="Latest"
          states={linkStates}
          variant="link"
        />
      </div>
    </div>
  ),
};

export const UtilityRow: Story = {
  parameters: {
    docs: {
      story: {
        iframeHeight: 80,
      },
    },
  },
  args: {
    label: "Latest",
    variant: "link",
    size: "sm-md-weight",
    href: "/latest",
  },
  render: () => (
    <nav>
      <NavigationMenuNavList
        ariaLabel="Utility navigation"
        listClassName="flex flex-wrap items-center gap-3"
      >
        {[
          { label: "Latest", href: "/latest" },
          { label: "Newsletters", href: "/newsletters" },
          { label: "The Corner", href: "/corner" },
        ].map((link, index) => (
          <NavigationMenuItem
            className="flex items-center gap-3"
            key={link.href}
          >
            {index > 0 && (
              <Separator
                className="h-4 self-center"
                color="light"
                orientation="vertical"
              />
            )}
            <NavMenuItem
              href={link.href}
              label={link.label}
              size="sm-md-weight"
              variant="link"
            />
          </NavigationMenuItem>
        ))}
      </NavigationMenuNavList>
    </nav>
  ),
};

export const DropdownDefault: Story = {
  args: {
    label: "Politics & Government",
    variant: "dropdown",
    size: "lg",
    withChevron: true,
  },
};

export const DropdownSelected: Story = {
  args: {
    label: "Politics & Government",
    variant: "dropdown",
    size: "lg",
    ariaCurrentPage: true,
    withChevron: true,
  },
};

export const DropdownExpanded: Story = {
  parameters: {
    docs: {
      story: {
        iframeHeight: 420,
      },
    },
  },
  args: {
    label: "Politics & Government",
    variant: "dropdown",
    isExpanded: true,
    withChevron: true,
  },
  render: (args) => (
    <Collapsible className="relative" defaultOpen>
      <CollapsibleTrigger
        className={cn(
          "group m-0 inline-flex cursor-pointer items-center bg-transparent p-0 font-[inherit] leading-[inherit] whitespace-nowrap text-inherit outline-none",
          navigationMenuTriggerVariants({
            size: "lg",
            isExpanded: true,
            isSelected: false,
          }),
        )}
      >
        {args.label}
        <ChevronDownIcon className="size-4 shrink-0 group-data-[state=open]:hidden" />
        <ChevronUpIcon className="hidden size-4 shrink-0 group-data-[state=open]:inline-block" />
      </CollapsibleTrigger>
      <CollapsibleContent className="absolute top-full left-0 z-50 w-max pt-2">
        <GlobalNavigationDropdownPanel
          currentPath="/politics/domestic"
          links={samplePoliticsDropdownLinks}
        />
      </CollapsibleContent>
    </Collapsible>
  ),
};

export const LinkDefault: Story = {
  args: {
    label: "Latest",
    variant: "link",
    size: "lg",
    href: "/latest",
  },
};

export const LinkSelected: Story = {
  args: {
    label: "Latest",
    variant: "link",
    size: "lg",
    href: "/latest",
    ariaCurrentPage: true,
  },
};

export const LinkSmall: Story = {
  args: {
    label: "Latest",
    variant: "link",
    size: "sm",
    href: "/latest",
  },
};

export const LinkSmallMedium: Story = {
  args: {
    label: "Latest",
    variant: "link",
    size: "sm-md-weight",
    href: "/latest",
  },
};

export const DropdownExpandedFeatured: Story = {
  parameters: {
    docs: {
      story: {
        iframeHeight: 420,
      },
    },
  },
  args: {
    label: "Features",
    variant: "dropdown",
    isExpanded: true,
    withChevron: true,
  },
  render: (args) => (
    <Collapsible className="relative" defaultOpen>
      <CollapsibleTrigger
        className={cn(
          "group m-0 inline-flex cursor-pointer items-center bg-transparent p-0 font-[inherit] leading-[inherit] whitespace-nowrap text-inherit outline-none",
          navigationMenuTriggerVariants({
            size: "lg",
            isExpanded: true,
            isSelected: false,
          }),
        )}
      >
        {args.label}
        <ChevronDownIcon className="size-4 shrink-0 group-data-[state=open]:hidden" />
        <ChevronUpIcon className="hidden size-4 shrink-0 group-data-[state=open]:inline-block" />
      </CollapsibleTrigger>
      <CollapsibleContent className="absolute top-full left-0 z-50 w-max pt-2">
        <GlobalNavigationDropdownPanel
          className="min-w-75"
          links={sampleFeaturedDropdownLinks}
        />
      </CollapsibleContent>
    </Collapsible>
  ),
};
