import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { DownloadButton } from "@/components/DownloadButton/DownloadButton";
import { DownloadIcon } from "@/components/icons/download";

const meta = {
  title: "Download Button",
  component: DownloadButton,
  args: {
    href: "https://cdn.example.com/files/2026-06-issue.pdf",
    label: "PDF",
    errorMessage: "Couldn't download the PDF. Please try again.",
  },
} satisfies Meta<typeof DownloadButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    variant: "secondary",
    size: "lg",
    icon: <DownloadIcon />,
  },
};

export const WithoutIcon: Story = {
  args: {
    variant: "tertiary",
    label: "Download MP3",
    href: "https://media.simplecast.com/episode.mp3",
  },
};
