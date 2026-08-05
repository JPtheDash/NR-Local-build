import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { FooterDisplay } from "@/components/Footer/FooterDisplay";
import {
  minimalFooterContent,
  sampleFooterContent,
} from "@/components/Footer/Footer.mocks";

const meta = {
  title: "Footer",
  component: FooterDisplay,
  parameters: {
    layout: "fullscreen",
  },
  args: {
    content: sampleFooterContent,
    copyright: "© 2026 National Review",
    legalLinksLabel: "Legal",
  },
} satisfies Meta<typeof FooterDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithLegalLanguage: Story = {
  args: {
    content: {
      ...sampleFooterContent,
      legalLanguage: sampleFooterContent.nriLegalLanguage,
    },
  },
};

export const Minimal: Story = {
  args: {
    content: minimalFooterContent,
  },
};
