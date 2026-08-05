import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { FooterLegalBody } from "@/components/Footer/Footer.types";
import { FooterLegal } from "@/components/Footer/FooterLegal";
import { setNavigationMockPathname } from "@/lib/test/navigation-mock";

function legalBody(text: string): FooterLegalBody {
  return [
    {
      _type: "block",
      _key: "b1",
      style: "normal",
      markDefs: [],
      children: [{ _type: "span", _key: "s1", marks: [], text }],
    },
  ];
}

const defaultLegal = legalBody("Default legal language");
const nriLegal = legalBody("NRI legal language");

describe("FooterLegal", () => {
  it("renders the default legal language on the home page", () => {
    setNavigationMockPathname("/");
    render(
      <FooterLegal legalLanguage={defaultLegal} nriLegalLanguage={nriLegal} />,
    );

    expect(screen.getByText("Default legal language")).toBeInTheDocument();
    expect(screen.queryByText("NRI legal language")).not.toBeInTheDocument();
  });

  it("renders the NRI legal language on /nri", () => {
    setNavigationMockPathname("/nri");
    render(
      <FooterLegal legalLanguage={defaultLegal} nriLegalLanguage={nriLegal} />,
    );

    expect(screen.getByText("NRI legal language")).toBeInTheDocument();
    expect(
      screen.queryByText("Default legal language"),
    ).not.toBeInTheDocument();
  });

  it("renders the NRI legal language on a nested /nri/ route", () => {
    setNavigationMockPathname("/nri/some-article");
    render(
      <FooterLegal legalLanguage={defaultLegal} nriLegalLanguage={nriLegal} />,
    );

    expect(screen.getByText("NRI legal language")).toBeInTheDocument();
  });

  it("does not treat a partial segment match as an NRI route", () => {
    setNavigationMockPathname("/nriche/story");
    render(
      <FooterLegal legalLanguage={defaultLegal} nriLegalLanguage={nriLegal} />,
    );

    expect(screen.getByText("Default legal language")).toBeInTheDocument();
  });

  it("renders nothing when no default variant is configured", () => {
    setNavigationMockPathname("/");
    const { container } = render(<FooterLegal nriLegalLanguage={nriLegal} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing on an NRI route when no NRI variant is configured", () => {
    setNavigationMockPathname("/nri");
    const { container } = render(<FooterLegal legalLanguage={defaultLegal} />);

    expect(container).toBeEmptyDOMElement();
  });
});
