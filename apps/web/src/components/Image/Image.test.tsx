import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { Image } from "@/components/Image/Image";

describe("Image", () => {
  it("routes Sanity CDN URLs to the Sanity image component", () => {
    render(
      <Image
        alt="Sanity hero"
        className="object-cover"
        height={675}
        src="https://cdn.sanity.io/images/project/dataset/abc123-800x600.jpg"
        width={1200}
        data-testid="sanity-image"
      />,
    );

    const image = screen.getByRole("img", { name: "Sanity hero" });
    expect(image).toHaveAttribute("data-testid", "sanity-image");
    expect(image).toHaveAttribute(
      "src",
      "https://cdn.sanity.io/images/project/dataset/abc123-800x600.jpg",
    );
    expect(image).toHaveClass("object-cover");
  });

  it("routes external URLs to the Next.js image component", () => {
    render(
      <Image
        alt="External photo"
        height={400}
        src="https://example.com/photo.jpg"
        width={600}
        data-testid="next-image"
      />,
    );

    const image = screen.getByRole("img", { name: "External photo" });
    expect(image).toHaveAttribute("data-testid", "next-image");
    expect(image).toHaveAttribute("src", "https://example.com/photo.jpg");
  });

  it("routes relative URLs to the Next.js image component", () => {
    render(
      <Image
        alt="Local asset"
        height={64}
        src="/test-avatar.jpg"
        width={64}
        data-testid="next-image"
      />,
    );

    const image = screen.getByRole("img", { name: "Local asset" });
    expect(image).toHaveAttribute("data-testid", "next-image");
    expect(image).toHaveAttribute("src", "/test-avatar.jpg");
  });

  it("routes static imports to the Next.js image component", () => {
    render(
      <Image
        alt="Imported asset"
        height={100}
        src={{ src: "/imported.jpg", height: 100, width: 100 }}
        width={100}
        data-testid="next-image"
      />,
    );

    const image = screen.getByRole("img", { name: "Imported asset" });
    expect(image).toHaveAttribute("data-testid", "next-image");
    expect(image).toHaveAttribute("src", "/imported.jpg");
  });

  it("has correct displayName", () => {
    expect(Image.displayName).toBe("Image");
  });
});
