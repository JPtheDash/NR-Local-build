import { z } from "zod";

import { ApiRequestError } from "@/lib/checkout-api";

export type InvitePayload = Readonly<{
  emails: string[];
  daisyChainId: string;
}>;

export type InviteSuccessResponse = Readonly<{
  sentCount: number;
  emails: string[];
}>;

const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.string(), z.unknown()).optional(),
  }),
});

const inviteSuccessResponseSchema = z.object({
  sentCount: z.number(),
  emails: z.array(z.string()),
});

export async function postInvite(
  payload: InvitePayload,
): Promise<InviteSuccessResponse> {
  const response = await fetch("/api/friends/invite", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const json: unknown = await response.json().catch(() => null);
    const parsed = apiErrorSchema.safeParse(json);
    if (parsed.success) {
      throw new ApiRequestError(
        parsed.data.error.code,
        parsed.data.error.message,
        {
          httpStatus: response.status,
          details: parsed.data.error.details,
        },
      );
    }
    throw new ApiRequestError("INTERNAL", "Request failed", {
      httpStatus: response.status,
    });
  }

  return inviteSuccessResponseSchema.parse(await response.json());
}
