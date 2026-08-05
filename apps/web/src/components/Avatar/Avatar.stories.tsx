import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Avatar } from "@/components/Avatar/Avatar";

const meta = {
  title: "Base Components/Avatar",
  component: Avatar,
  parameters: {
    docs: {
      description: {
        component:
          "Profile avatar showing an image or initials fallback in sm, md, and lg sizes. Provide meaningful alt text when using the image variant. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
} satisfies Meta<typeof Avatar>;

export default meta;

type Story = StoryObj<typeof meta>;

const sampleImage = {
  src: "/avatar.jpg",
  alt: "Profile photo",
};

/** Figma: Avatar / image / sm — 24 × 24 */
export const ImageSmall: Story = {
  args: { size: "sm", ...sampleImage },
  render: (args) => <Avatar {...args} />,
};

/** Figma: Avatar / image / md — 40 × 40 */
export const ImageMedium: Story = {
  args: { size: "md", ...sampleImage },
  render: (args) => <Avatar {...args} />,
};

/** Figma: Avatar / image / lg — 48 × 48 */
export const ImageLarge: Story = {
  args: { size: "lg", ...sampleImage },
  render: (args) => <Avatar {...args} />,
};

/** Figma: Avatar / fallback / sm — 24 × 24 */
export const FallbackSmall: Story = {
  args: { size: "sm", initials: "NR" },
  render: (args) => <Avatar {...args} />,
};

/** Figma: Avatar / fallback / md — 40 × 40 */
export const FallbackMedium: Story = {
  args: { size: "md", initials: "NR" },
  render: (args) => <Avatar {...args} />,
};

/** Figma: Avatar / fallback / lg — 48 × 48 */
export const FallbackLarge: Story = {
  args: { size: "lg", initials: "NR" },
  render: (args) => <Avatar {...args} />,
};

/** Hidden from assistive technology — for contexts where adjacent text already names the person. */
export const Decorative: Story = {
  args: { size: "md", decorative: true, ...sampleImage },
  render: (args) => <Avatar {...args} />,
};
