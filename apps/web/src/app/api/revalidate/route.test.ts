import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const mockParseBody = vi.hoisted(() => vi.fn());
const mockRevalidatePath = vi.hoisted(() => vi.fn());
const mockRevalidateTag = vi.hoisted(() => vi.fn());

vi.mock("next-sanity/webhook", () => ({ parseBody: mockParseBody }));
vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
  revalidateTag: mockRevalidateTag,
}));
vi.mock("@/sanity/revalidate-secret", () => ({
  getRevalidateSecret: () => "secret",
}));

import { POST } from "@/app/api/revalidate/route";

const request = () =>
  new NextRequest("https://app/api/revalidate", { method: "POST" });

afterEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/revalidate", () => {
  it("revalidates tags when the payload carries tags", async () => {
    mockParseBody.mockResolvedValue({
      isValidSignature: true,
      body: { tags: ["slackSettings"] },
    });

    const response = await POST(request());

    expect(response.status).toBe(200);
    expect(mockRevalidateTag).toHaveBeenCalledWith("slackSettings", {
      expire: 0,
    });
  });

  it("revalidates paths when the payload carries paths", async () => {
    mockParseBody.mockResolvedValue({
      isValidSignature: true,
      body: { paths: ["/article/foo"] },
    });

    const response = await POST(request());

    expect(response.status).toBe(200);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/article/foo");
  });

  it("rejects an invalid signature with 401", async () => {
    mockParseBody.mockResolvedValue({ isValidSignature: false, body: null });

    const response = await POST(request());

    expect(response.status).toBe(401);
    expect(mockRevalidatePath).not.toHaveBeenCalled();
    expect(mockRevalidateTag).not.toHaveBeenCalled();
  });

  it("returns 400 when neither paths nor tags are present", async () => {
    mockParseBody.mockResolvedValue({ isValidSignature: true, body: {} });

    const response = await POST(request());

    expect(response.status).toBe(400);
  });
});
