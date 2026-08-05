import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Badge } from "@/components/Badge/Badge";

const meta = {
  title: "Base Components/Badge",
  component: Badge,
  parameters: {
    docs: {
      description: {
        component:
          "Compact status and media badges for live, video, audio, gallery, comments, and outline treatments in md and sm sizes. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "default",
        "outline",
        "live",
        "video",
        "audio",
        "gallery",
        "comments",
      ],
    },
    size: { control: "select", options: ["md", "sm"] },
    label: { control: "text" },
    className: { control: "text" },
  },
  args: {
    variant: "default" as const,
    size: "md" as const,
    label: "Badge",
  },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { variant: "default", size: "md" },
  render: (args) => <Badge {...args} />,
};

export const DefaultSmall: Story = {
  args: { variant: "default", size: "sm" },
  render: (args) => <Badge {...args} />,
};

export const Outline: Story = {
  args: { variant: "outline", size: "md" },
  render: (args) => <Badge {...args} />,
};

export const OutlineSmall: Story = {
  args: { variant: "outline", size: "sm" },
  render: (args) => <Badge {...args} />,
};

export const Live: Story = {
  args: { variant: "live", size: "md", label: "Live" },
  render: (args) => <Badge {...args} />,
};

export const LiveSmall: Story = {
  args: { variant: "live", size: "sm", label: "Live" },
  render: (args) => <Badge {...args} />,
};

export const Audio: Story = {
  args: { variant: "audio", size: "md", label: "1:23" },
  render: (args) => <Badge {...args} />,
};

export const AudioSmall: Story = {
  args: { variant: "audio", size: "sm", label: "1:23" },
  render: (args) => <Badge {...args} />,
};

export const Video: Story = {
  args: { variant: "video", size: "md", label: "11:30" },
  render: (args) => <Badge {...args} />,
};

export const VideoSmall: Story = {
  args: { variant: "video", size: "sm", label: "11:30" },
  render: (args) => <Badge {...args} />,
};

export const Gallery: Story = {
  args: { variant: "gallery", size: "md", label: "1/5" },
  render: (args) => <Badge {...args} />,
};

export const GallerySmall: Story = {
  args: { variant: "gallery", size: "sm", label: "1/5" },
  render: (args) => <Badge {...args} />,
};
