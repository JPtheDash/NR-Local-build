import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { CategoryHeroContentPackageDisplay } from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackageDisplay";
import {
  imageDisplayPackageArgs,
  videoDisplayPackageArgs,
} from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackage.mocks";

const meta = {
  title: "Blocks/Category Hero Content Package",
  component: CategoryHeroContentPackageDisplay,
  argTypes: {
    topSpacing: { control: "boolean" },
    bottomSpacing: { control: "boolean" },
  },
} satisfies Meta<typeof CategoryHeroContentPackageDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Image: Story = {
  args: imageDisplayPackageArgs,
};

export const Video: Story = {
  args: videoDisplayPackageArgs,
};

export const WithoutMedia: Story = {
  args: {
    hero: { ...imageDisplayPackageArgs.hero, media: undefined },
    secondary: { ...imageDisplayPackageArgs.secondary, media: undefined },
    rail: { ...imageDisplayPackageArgs.rail, media: undefined },
  },
};

export const WithoutAuthors: Story = {
  args: {
    hero: { ...imageDisplayPackageArgs.hero, authors: undefined },
    secondary: { ...imageDisplayPackageArgs.secondary, authors: undefined },
    rail: { ...imageDisplayPackageArgs.rail, authors: undefined },
  },
};

export const WithoutDuration: Story = {
  args: {
    hero: { ...videoDisplayPackageArgs.hero, duration: undefined },
    secondary: { ...videoDisplayPackageArgs.secondary, duration: undefined },
    rail: { ...videoDisplayPackageArgs.rail, duration: undefined },
  },
};

export const WithoutEyebrowOrContributors: Story = {
  args: {
    ...videoDisplayPackageArgs,
    rail: {
      ...videoDisplayPackageArgs.rail,
      contributors: undefined,
      eyebrow: undefined,
    },
  },
};
