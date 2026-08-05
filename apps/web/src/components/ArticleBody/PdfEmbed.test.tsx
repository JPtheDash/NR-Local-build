import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { PdfEmbed } from "./PdfEmbed";

describe("PdfEmbed", () => {
  it("renders an uploaded PDF in an iframe with a download link", async () => {
    render(
      await PdfEmbed({
        fileUrl: "https://cdn.sanity.io/files/p/d/report.pdf",
        fileName: "report.pdf",
      }),
    );

    expect(screen.getByTitle("PDF document")).toHaveAttribute(
      "src",
      "https://cdn.sanity.io/files/p/d/report.pdf",
    );
    expect(screen.getByRole("link", { name: "Download PDF" })).toHaveAttribute(
      "href",
      "https://cdn.sanity.io/files/p/d/report.pdf",
    );
  });

  it("resolves a legacy Scribd document through oEmbed", async () => {
    render(
      await PdfEmbed({
        scribdUrl: "https://www.scribd.com/document/98765/My-Doc",
      }),
    );

    expect(screen.getByTestId("oembed-embed")).toHaveAttribute(
      "data-url",
      "https://www.scribd.com/document/98765/My-Doc",
    );
  });

  it("uses the title as the iframe title and caption", async () => {
    render(
      await PdfEmbed({
        fileUrl: "https://cdn.sanity.io/files/p/d/report.pdf",
        title: "Quarterly Report",
      }),
    );

    expect(screen.getByTitle("Quarterly Report")).toBeInTheDocument();
    expect(screen.getByText("Quarterly Report")).toBeInTheDocument();
  });

  it("renders nothing when neither a file nor a Scribd URL is provided", async () => {
    const { container } = render(await PdfEmbed({}));

    expect(container).toBeEmptyDOMElement();
  });
});
