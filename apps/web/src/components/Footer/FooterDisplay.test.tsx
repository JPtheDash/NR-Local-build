import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { render, screen, within } from "@/lib/test/test-utils";

import type { FooterContent } from "@/components/Footer/Footer.types";
import { FooterDisplay } from "@/components/Footer/FooterDisplay";
import {
  minimalFooterContent,
  sampleFooterContent,
} from "@/components/Footer/Footer.mocks";
import { setNavigationMockPathname } from "@/lib/test/navigation-mock";

const wordmarkImage = {
  _type: "image" as const,
  asset: { _type: "reference" as const, _ref: "image-abc-190x44-svg" },
};

// One column and no other lists, so the wordmark list is the only list/listitem
// in the tree and can be asserted on by role alone.
const seriesColumnContent: FooterContent = {
  columns: [
    {
      key: "series",
      heading: "Series",
      alwaysExpanded: true,
      links: [
        {
          key: "s1",
          label: "The Corner",
          href: "/the-corner",
          image: wordmarkImage,
        },
        {
          key: "s2",
          label: "The Morning Jolt",
          href: "/newsletters/the-morning-jolt",
          image: wordmarkImage,
        },
      ],
    },
  ],
  socialLinks: [],
  legalLinks: [],
};

const textColumnContent: FooterContent = {
  columns: [
    {
      key: "topics",
      heading: "Topics",
      alwaysExpanded: true,
      links: [{ key: "t1", label: "The Latest", href: "/latest" }],
    },
  ],
  socialLinks: [],
  legalLinks: [],
};

function renderFooter(content = sampleFooterContent) {
  return render(
    <FooterDisplay
      content={content}
      copyright="© 2026 National Review"
      legalLinksLabel="Legal"
    />,
  );
}

describe("FooterDisplay", () => {
  it("renders the contentinfo landmark with the copyright line", () => {
    renderFooter();

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText("© 2026 National Review")).toBeVisible();
  });

  it("renders each configured column heading and its links", () => {
    renderFooter();

    expect(screen.getByRole("button", { name: "Topics" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.getByRole("link", { name: "The Latest" })).toHaveAttribute(
      "href",
      "/latest",
    );
    expect(screen.getByText("Subscribe NR")).toBeInTheDocument();
  });

  it("does not render an accordion toggle for an always-expanded column", () => {
    renderFooter();

    expect(
      screen.queryByRole("button", { name: "Subscribe NR" }),
    ).not.toBeInTheDocument();
  });

  it("expands a collapsed column when its toggle is activated", async () => {
    const user = userEvent.setup();
    renderFooter();

    const toggle = screen.getByRole("button", { name: "Topics" });
    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  it("renders the column call to action as a link", () => {
    renderFooter();

    expect(
      screen.getByRole("link", { name: "Subscribe for $2 a week" }),
    ).toHaveAttribute("href", "/subscribe");
  });

  it("renders the band headings, social links, and support cta", () => {
    renderFooter();

    expect(screen.getByText("Sign up to our emails")).toBeInTheDocument();
    expect(screen.getByText("Follow us")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Follow us on Facebook" }),
    ).toHaveAttribute("href", "https://www.facebook.com/NationalReview");
    expect(screen.getByRole("link", { name: "Support Us" })).toHaveAttribute(
      "href",
      "/donate",
    );
  });

  it("rules a wordmark column off above the first entry and below every entry", () => {
    renderFooter(seriesColumnContent);

    expect(screen.getByRole("list")).toHaveClass("border-t");

    const entries = screen.getAllByRole("listitem");
    expect(entries).toHaveLength(2);
    expect(entries[0]).toHaveClass("border-b");
    expect(entries[1]).toHaveClass("border-b");
  });

  it("does not rule off a column of text links", () => {
    renderFooter(textColumnContent);

    expect(screen.getByRole("list")).not.toHaveClass("border-t");
    expect(screen.getByRole("listitem")).not.toHaveClass("border-b");
  });

  it("renders the legal links inside a labelled navigation landmark", () => {
    renderFooter();

    const legalNav = screen.getByRole("navigation", { name: "Legal" });
    expect(
      within(legalNav).getByRole("link", { name: "Privacy Policy" }),
    ).toBeInTheDocument();
  });

  it("renders the NRI legal language only on an NRI route", () => {
    setNavigationMockPathname("/nri");
    renderFooter();

    expect(screen.getByText(/EIN# 13-3649537/)).toBeInTheDocument();
  });

  it("omits unconfigured pieces", () => {
    renderFooter(minimalFooterContent);

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByText("Follow us")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Support Us" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/EIN#/)).not.toBeInTheDocument();
  });
});
