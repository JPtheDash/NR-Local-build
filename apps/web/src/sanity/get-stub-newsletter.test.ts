import { beforeEach, describe, expect, it, vi } from "vitest";

import { getStubNewsletter } from "@/sanity/get-stub-newsletter";

const mockSanityFetch = vi.hoisted(() => vi.fn());

vi.mock("@/sanity/live", () => ({ sanityFetch: mockSanityFetch }));

vi.mock("@/sanity/image", () => ({
  sanityImageToProps: () => ({ src: "/cover.jpg", alt: "" }),
}));

const newsletter = (slug: string) => ({
  title: "The Week",
  frequencyLabel: "Weekly",
  slug,
  description: "A weekly digest.",
  image: { alt: "", image: {} },
});

describe("getStubNewsletter", () => {
  beforeEach(() => {
    mockSanityFetch.mockReset();
  });

  it("maps a newsletter carrying a known Newsletter ID", async () => {
    mockSanityFetch.mockResolvedValue({ data: newsletter("weekly") });

    const result = await getStubNewsletter();

    expect(result).toMatchObject({
      title: "The Week",
      frequencyLabel: "Weekly",
      newsletterId: "weekly",
    });
  });

  it("drops an id outside the known set so no subscribe form is offered", async () => {
    mockSanityFetch.mockResolvedValue({ data: newsletter("not-a-newsletter") });

    const result = await getStubNewsletter();

    expect(result).not.toBeNull();
    expect(result?.newsletterId).toBeUndefined();
  });

  it("returns null when the dataset has no usable newsletter", async () => {
    mockSanityFetch.mockResolvedValue({ data: null });

    await expect(getStubNewsletter()).resolves.toBeNull();
  });
});
