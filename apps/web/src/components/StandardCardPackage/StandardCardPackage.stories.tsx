import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { StandardCardPackage } from "@/components/StandardCardPackage/StandardCardPackage";
import {
  createStandardCardPackageSecondaryArticles,
  mockFeatured,
} from "@/components/StandardCardPackage/StandardCardPackage.mocks";

const placeholderFeaturedImage = {
  alt: "Featured article placeholder",
  height: 400,
  src: "https://placeholdit.com/600x400/dddddd/999999",
  width: 600,
};

const placeholderCardImage = {
  alt: "Article thumbnail placeholder",
  height: 90,
  src: "https://placeholdit.com/160x90/dddddd/999999",
  width: 160,
};

const withPlaceholderImages = (
  secondaryArticles: ReturnType<
    typeof createStandardCardPackageSecondaryArticles
  >,
) =>
  secondaryArticles.map((article) => ({
    ...article,
    image: placeholderCardImage,
  }));

const packageArgs = {
  featured: {
    ...mockFeatured,
    image: placeholderFeaturedImage,
  },
  secondaryArticles: withPlaceholderImages(
    createStandardCardPackageSecondaryArticles("highlighted"),
  ),
  sectionHeader: { label: "iran war" },
  topSpacing: true,
};

const meta = {
  title: "Blocks/Standard Card Package",
  component: StandardCardPackage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Content package with a featured article and secondary article list, with optional section header. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    topSpacing: { control: "boolean" },
    sectionHeader: { control: "object" },
    featured: { control: false },
    secondaryArticles: { control: false },
  },
  args: packageArgs,
} satisfies Meta<typeof StandardCardPackage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: packageArgs,
  render: (args) => <StandardCardPackage {...args} />,
};

export const WithoutTopSpacing: Story = {
  args: {
    ...packageArgs,
    topSpacing: false,
  },
  render: (args) => <StandardCardPackage {...args} />,
};

export const WithoutSectionHeader: Story = {
  args: {
    ...packageArgs,
    sectionHeader: undefined,
  },
  render: (args) => <StandardCardPackage {...args} />,
};

export const WithAdSlot: Story = {
  args: {
    ...packageArgs,
    secondaryArticles: packageArgs.secondaryArticles.slice(0, 3),
    adSlot: (
      <div className="bg-bg-ads-default flex h-62.5 w-75 items-center justify-center">
        Advertisement
      </div>
    ),
  },
  render: (args) => <StandardCardPackage {...args} />,
};
