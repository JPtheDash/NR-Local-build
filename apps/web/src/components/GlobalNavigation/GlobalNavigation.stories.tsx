import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactNode } from "react";

import { GlobalNavigationClient } from "@/components/GlobalNavigation/GlobalNavigationClient";
import { sampleGlobalNavigationFixtureData } from "@/components/GlobalNavigation/GlobalNavigation.mocks";
import { GlobalNavigationAccountOverrideProvider } from "@/components/GlobalNavigation/use-global-navigation-account";

function withSignedInAccount(firstName: string) {
  return function SignedInAccountDecorator(Story: () => ReactNode) {
    return (
      <GlobalNavigationAccountOverrideProvider
        value={{
          isLoaded: true,
          isSignedIn: true,
          user: { firstName, primaryEmailAddress: null },
        }}
      >
        <Story />
      </GlobalNavigationAccountOverrideProvider>
    );
  };
}

const meta = {
  title: "GlobalNavigation",
  component: GlobalNavigationClient,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  argTypes: {
    layout: {
      control: "select",
      options: ["default", "scroll"],
    },
    ctaLinks: { control: "object" },
    primaryMenu: { control: "object" },
    utilityMenu: { control: "object" },
    initialMobileMenuOpen: { control: "boolean" },
    initialSectionsMenuOpen: { control: "boolean" },
    showAuthLinks: { control: "boolean" },
  },
  args: {
    ...sampleGlobalNavigationFixtureData,
    initialMobileMenuOpen: false,
    initialSectionsMenuOpen: false,
  },
} satisfies Meta<typeof GlobalNavigationClient>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SignedInNonSubscriber: Story = {
  args: {
    isSubscriber: false,
  },
  decorators: [withSignedInAccount("Josh")],
};

export const SignedInSubscriber: Story = {
  args: {
    isSubscriber: true,
  },
  decorators: [withSignedInAccount("Josh")],
};

export const Immersive: Story = {
  args: {
    variant: "immersive",
  },
  parameters: {
    backgrounds: { default: "dark" },
  },
};
