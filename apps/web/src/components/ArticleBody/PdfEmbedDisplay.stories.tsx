import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { PdfEmbedDisplay } from "./PdfEmbedDisplay";

const meta = {
  title: "Article Body/PDF Embed",
  component: PdfEmbedDisplay,
} satisfies Meta<typeof PdfEmbedDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

export const UploadedPdf: Story = {
  args: {
    fileUrl:
      "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    title: "Quarterly Report",
    heightPx: 800,
    downloadLabel: "Download PDF",
  },
};
