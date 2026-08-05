import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { Avatar } from "@/components/Avatar/Avatar";

describe("Avatar", () => {
  it("renders the fallback initials", () => {
    render(<Avatar initials="AB" />);
    expect(screen.getByText("AB")).toBeInTheDocument();
  });

  it("defaults to NR when no initials are provided", () => {
    render(<Avatar />);
    expect(screen.getByText("NR")).toBeInTheDocument();
  });

  it("renders an image with the correct alt text", () => {
    render(<Avatar alt="Profile photo" src="/test-avatar.jpg" />);
    expect(
      screen.getByRole("img", { name: "Profile photo" }),
    ).toBeInTheDocument();
  });

  it("keeps an explicitly empty alt so decorative avatars stay hidden", () => {
    render(
      <Avatar alt="" firstName="Jane" lastName="Smith" src="/decorative.jpg" />,
    );
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("falls back to the name when no alt is provided", () => {
    render(<Avatar firstName="Jane" lastName="Smith" src="/named.jpg" />);
    expect(screen.getByRole("img", { name: "Jane Smith" })).toBeInTheDocument();
  });

  it("hides a decorative image avatar from assistive technology", () => {
    render(
      <Avatar decorative firstName="Jane" lastName="Smith" src="/named.jpg" />,
    );
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("hides decorative fallback initials from assistive technology", () => {
    render(<Avatar decorative initials="JS" />);
    expect(screen.getByText("JS").parentElement).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("merges className onto the root element", () => {
    render(<Avatar className="ring-2" initials="NR" />);
    expect(screen.getByText("NR").parentElement).toHaveClass("ring-2");
  });

  it("has correct displayName", () => {
    expect(Avatar.displayName).toBe("Avatar");
  });
});
